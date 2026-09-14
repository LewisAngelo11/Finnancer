-- SOLO para una base PostgreSQL local vacía y desechable, nunca en Supabase.
-- Simula únicamente la identidad y los roles necesarios para probar la migración.
\set ON_ERROR_STOP on
create schema auth;
do $$ begin
  if not exists (select from pg_roles where rolname = 'anon') then create role anon; end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
end $$;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
grant usage on schema auth to authenticated;

\ir ../migrations/20260912000100_create_user_onboarding.sql

begin;
insert into auth.users values
  ('00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000002');

create function public.expect_onboarding_error(query text, expected_state text)
returns void language plpgsql as $$
begin
  begin
    execute query;
  exception when others then
    if sqlstate = expected_state then return; end if;
    raise;
  end;
  raise exception 'La operación debía fallar con %: %', expected_state, query;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);

-- Caso personal válido, id y fechas asignados automáticamente.
insert into public.user_onboarding (scope, personal_goal, recommended_plan, selected_plan)
values ('personal', 'understand_spending', 'emprendedor', 'profesional');

do $$ begin
  assert (select count(*) = 1 from public.user_onboarding);
  assert (select completed_at is not null and updated_at is not null from public.user_onboarding);
end $$;

-- No se duplica el onboarding ni se falsifican propietarios o fechas.
select public.expect_onboarding_error($q$
  insert into public.user_onboarding (scope, personal_goal, recommended_plan, selected_plan)
  values ('personal', 'other', 'emprendedor', 'emprendedor')
$q$, '23505');
select public.expect_onboarding_error($q$
  insert into public.user_onboarding (user_id, scope, personal_goal, recommended_plan, selected_plan)
  values ('00000000-0000-0000-0000-000000000002', 'personal', 'other', 'emprendedor', 'emprendedor')
$q$, '42501');
select public.expect_onboarding_error('update public.user_onboarding set completed_at = now()', '42501');
select public.expect_onboarding_error('update public.user_onboarding set updated_at = now()', '42501');
select public.expect_onboarding_error($q$update public.user_onboarding set user_id = '00000000-0000-0000-0000-000000000002'$q$, '42501');
select public.expect_onboarding_error('delete from public.user_onboarding', '42501');

-- Validación de preguntas condicionales y valores desconocidos.
select public.expect_onboarding_error('update public.user_onboarding set personal_goal = null', '23514');
select public.expect_onboarding_error($q$update public.user_onboarding set personal_goal = 'unknown'$q$, '23514');
select public.expect_onboarding_error($q$update public.user_onboarding set business_type = 'company'$q$, '23514');
select public.expect_onboarding_error($q$update public.user_onboarding set team_size = 'solo'$q$, '23514');
select public.expect_onboarding_error($q$update public.user_onboarding set scope = 'ambas'$q$, '23514');
select public.expect_onboarding_error($q$update public.user_onboarding set selected_plan = 'empresa'$q$, '23514');
select public.expect_onboarding_error('update public.user_onboarding set questionnaire_version = 0', '23514');

-- Negocio independiente no requiere equipo ni reto personal.
update public.user_onboarding
set scope = 'negocio', personal_goal = null, business_type = 'independent';
select public.expect_onboarding_error($q$update public.user_onboarding set team_size = 'solo'$q$, '23514');
select public.expect_onboarding_error($q$update public.user_onboarding set personal_goal = 'other'$q$, '23514');
select public.expect_onboarding_error($q$update public.user_onboarding set business_type = 'company'$q$, '23514');

-- Ambas requiere reto personal, negocio y equipo si corresponde.
update public.user_onboarding
set scope = 'ambas', personal_goal = 'save_consistently', business_type = 'company', team_size = '2_to_5';
select public.expect_onboarding_error('update public.user_onboarding set team_size = null', '23514');

-- Actualizar conserva la primera finalización y renueva updated_at.
do $$
declare original_completion timestamptz;
begin
  select completed_at into original_completion from public.user_onboarding;
  update public.user_onboarding set personal_goal = 'plan_future';
  assert (select completed_at = original_completion from public.user_onboarding);
  assert (select updated_at = statement_timestamp() from public.user_onboarding);
end $$;

-- El segundo usuario no ve ni modifica el registro del primero.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
do $$
declare affected integer;
begin
  assert (select count(*) = 0 from public.user_onboarding);
  update public.user_onboarding set personal_goal = 'other';
  get diagnostics affected = row_count;
  assert affected = 0;
end $$;
insert into public.user_onboarding (scope, personal_goal, recommended_plan, selected_plan)
values ('personal', 'other', 'emprendedor', 'emprendedor');
do $$ begin
  assert (select count(*) = 1 from public.user_onboarding);
end $$;

reset role;
set local role anon;
select public.expect_onboarding_error('select * from public.user_onboarding', '42501');
select public.expect_onboarding_error($q$
  insert into public.user_onboarding (scope, personal_goal, recommended_plan, selected_plan)
  values ('personal', 'other', 'emprendedor', 'emprendedor')
$q$, '42501');
reset role;

-- Eliminar la identidad elimina su onboarding, sin dejar registros huérfanos.
delete from auth.users where id = '00000000-0000-0000-0000-000000000001';
do $$ begin
  assert (select count(*) = 1 from public.user_onboarding);
end $$;
rollback;
\echo 'OK: validaciones, propiedad, RLS, fechas y eliminación en cascada.'
