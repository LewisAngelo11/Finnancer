-- SOLO para una base PostgreSQL local vacía y desechable, nunca en Supabase.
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
\ir ../migrations/20260916000100_create_financial_spaces.sql
\ir ../migrations/20260929000100_complete_onboarding_with_financial_space.sql

begin;
insert into auth.users values
  ('00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000002');

create function public.expect_completion_error(query text, expected_state text)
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

select public.complete_onboarding_with_financial_space(
  'negocio',
  null,
  'small_business',
  '2_to_5',
  'emprendedor',
  'emprendedor',
  'Luis Companies',
  'business'
);

do $$ begin
  assert (select count(*) = 1 from public.user_onboarding);
  assert (
    select count(*) = 1
    from public.financial_spaces
    where name = 'Luis Companies'
      and type = 'business'
  );
  assert (
    select count(*) = 1
    from public.financial_space_memberships
    where role = 'owner'
      and user_id = '00000000-0000-0000-0000-000000000001'
  );
end $$;

-- Repetir la finalización falla sin crear un segundo espacio.
select public.expect_completion_error($q$
  select public.complete_onboarding_with_financial_space(
    'negocio', null, 'small_business', '2_to_5',
    'emprendedor', 'emprendedor', 'Duplicado', 'business'
  )
$q$, '23505');
do $$ begin
  assert (select count(*) = 1 from public.financial_spaces);
end $$;

-- Si el espacio es inválido, también se revierte el onboarding.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
select public.expect_completion_error($q$
  select public.complete_onboarding_with_financial_space(
    'personal', 'understand_spending', null, null,
    'emprendedor', 'emprendedor', '   ', 'personal'
  )
$q$, '23514');
do $$ begin
  assert (select count(*) = 0 from public.user_onboarding);
  assert (select count(*) = 0 from public.financial_spaces);
  assert (select count(*) = 0 from public.financial_space_memberships);
end $$;

reset role;
set local role anon;
select public.expect_completion_error($q$
  select public.complete_onboarding_with_financial_space(
    'personal', 'other', null, null,
    'emprendedor', 'emprendedor', 'Anónimo', 'personal'
  )
$q$, '42501');
reset role;

rollback;
\echo 'OK: onboarding, espacio y membresía se crean o revierten juntos.'
