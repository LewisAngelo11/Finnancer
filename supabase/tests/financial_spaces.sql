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

\ir ../migrations/20260916000100_create_financial_spaces.sql
\ir ../migrations/20260929000200_restrict_financial_space_updates_to_owner.sql

begin;
insert into auth.users values
  ('00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000002');

create function public.expect_financial_space_error(query text, expected_state text)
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

-- La función crea el espacio y su propietario de forma atómica.
select public.create_financial_space('Luis Companies', 'business');

do $$ begin
  assert (
    select count(*) = 1
    from public.financial_spaces
    where name = 'Luis Companies'
      and type = 'business'
      and base_currency = 'MXN'
      and created_by = '00000000-0000-0000-0000-000000000001'
  );
  assert (
    select count(*) = 1
    from public.financial_space_memberships
    where user_id = '00000000-0000-0000-0000-000000000001'
      and role = 'owner'
  );
end $$;

-- Incluso un miembro con rol admin puede consultar, pero no editar el espacio.
reset role;
insert into public.financial_space_memberships (
  financial_space_id,
  user_id,
  role
)
select
  id,
  '00000000-0000-0000-0000-000000000002',
  'admin'
from public.financial_spaces
where name = 'Luis Companies';

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
do $$
declare affected integer;
begin
  update public.financial_spaces
  set name = 'Cambio de administrador'
  where name = 'Luis Companies';
  get diagnostics affected = row_count;
  assert affected = 0;
end $$;

reset role;
delete from public.financial_space_memberships
where user_id = '00000000-0000-0000-0000-000000000002';
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);

-- Se normalizan extremos del nombre y moneda.
select public.create_financial_space('  Mis finanzas  ', 'personal', 'mxn');
do $$ begin
  assert (
    select count(*) = 1
    from public.financial_spaces
    where name = 'Mis finanzas'
      and base_currency = 'MXN'
  );
end $$;

-- El propietario puede actualizar los datos editables del espacio.
update public.financial_spaces
set name = 'Luis Companies MX'
where name = 'Luis Companies';
do $$ begin
  assert (select count(*) = 1 from public.financial_spaces where name = 'Luis Companies MX');
end $$;

-- El cliente no puede falsificar al creador, las fechas ni una membresía ajena.
select public.expect_financial_space_error($q$
  insert into public.financial_spaces (name, type, created_by)
  values ('Ajeno', 'business', '00000000-0000-0000-0000-000000000002')
$q$, '42501');
select public.expect_financial_space_error(
  'update public.financial_spaces set created_at = now()',
  '42501'
);
select public.expect_financial_space_error($q$
  insert into public.financial_space_memberships (financial_space_id, role, user_id)
  select id, 'viewer', '00000000-0000-0000-0000-000000000002'
  from public.financial_spaces limit 1
$q$, '42501');
select public.expect_financial_space_error(
  'delete from public.financial_spaces',
  '42501'
);

-- Las restricciones rechazan nombres vacíos, monedas y enums desconocidos.
select public.expect_financial_space_error($q$
  select public.create_financial_space('   ', 'personal')
$q$, '23514');
select public.expect_financial_space_error($q$
  select public.create_financial_space('Moneda inválida', 'personal', 'PESO')
$q$, '23514');
select public.expect_financial_space_error($q$
  select public.create_financial_space('Tipo inválido', 'unknown')
$q$, '22P02');

-- Un usuario ajeno no puede ver ni modificar los espacios o membresías.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
do $$ begin
  assert (select count(*) = 0 from public.financial_spaces);
  assert (select count(*) = 0 from public.financial_space_memberships);
end $$;
do $$
declare affected integer;
begin
  update public.financial_spaces set name = 'No permitido';
  get diagnostics affected = row_count;
  assert affected = 0;
end $$;

-- Un segundo usuario puede crear su propio espacio sin acceder al primero.
select public.create_financial_space('Espacio de Ana', 'business');
do $$ begin
  assert (select count(*) = 1 from public.financial_spaces);
  assert (select count(*) = 1 from public.financial_space_memberships);
end $$;

reset role;
set local role anon;
select public.expect_financial_space_error(
  'select * from public.financial_spaces',
  '42501'
);
select public.expect_financial_space_error($q$
  select public.create_financial_space('Anónimo', 'personal')
$q$, '42501');
reset role;

rollback;
\echo 'OK: enums, creación atómica, validaciones, membresías y aislamiento RLS.'
