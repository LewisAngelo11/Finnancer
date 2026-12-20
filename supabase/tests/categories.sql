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
\ir ../migrations/20260929000200_restrict_financial_space_updates_to_owner.sql
\ir ../migrations/20261013000100_create_financial_accounts.sql
\ir ../migrations/20261020000100_create_contacts.sql
\ir ../migrations/20261021000100_allow_contact_updates.sql
\ir ../migrations/20261024000100_create_categories.sql
\ir ../migrations/20261107000100_create_transactions.sql
\ir ../migrations/20261201000100_create_frequent_transactions.sql

begin;
insert into auth.users
select ('00000000-0000-0000-0000-00000000000' || n)::uuid
from generate_series(1, 5) n;

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);
select public.create_financial_space('Catálogo A', 'personal') as space_a \gset
reset role;
insert into public.financial_space_memberships (financial_space_id, user_id, role) values
  (:'space_a', '00000000-0000-0000-0000-000000000002', 'admin'),
  (:'space_a', '00000000-0000-0000-0000-000000000003', 'viewer'),
  (:'space_a', '00000000-0000-0000-0000-000000000004', 'member');

set local role authenticated;
do $$
declare
  space_id uuid;
  category uuid;
  replacement uuid;
  movement uuid;
  template uuid;
begin
  select id into strict space_id from public.financial_spaces;
  update public.categories set name = 'Alterada' where financial_space_id is null;
  assert not found, 'Las predeterminadas son de solo lectura';

  insert into public.categories (financial_space_id, name, type)
    values (space_id, 'Equipo', 'expense') returning id into category;
  insert into public.categories (financial_space_id, name, type)
    values (space_id, 'Equipo', 'income');
  begin
    update public.categories set type = 'income' where id = category;
    raise exception 'El tipo debe ser inmutable';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.categories where id = category;
    raise exception 'No debe permitirse eliminar una categoría';
  exception when insufficient_privilege then null;
  end;

  insert into public.transactions (
    financial_space_id, type, concept, payment_method, amount, occurred_at, category_id, status
  ) values (space_id, 'expense', 'Compra', 'cash', 10, now(), category, 'pending')
    returning id into movement;
  insert into public.frequent_transactions (
    financial_space_id, name, type, concept, payment_method, category_id
  ) values (space_id, 'Compras', 'expense', 'Compra', 'cash', category)
    returning id into template;

  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000002', true);
  update public.categories set name = 'Material', description = 'Oficina' where id = category;
  assert found, 'El administrador debe poder editar';
  update public.categories set archived_at = statement_timestamp() where id = category;
  assert found;
  update public.transactions set notes = 'Historial' where id = movement;
  update public.frequent_transactions set notes = 'Plantilla' where id = template;
  assert exists (
    select from public.transactions t join public.categories c on c.id = t.category_id
    where t.id = movement and t.amount = 10 and c.name = 'Material' and c.archived_at is not null
  );
  assert exists (select from public.frequent_transactions where id = template and category_id = category);
  begin
    insert into public.transactions (
      financial_space_id, type, concept, payment_method, amount, occurred_at, category_id, status
    ) values (space_id, 'expense', 'Otra compra', 'cash', 10, now(), category, 'pending');
    raise exception 'Se aceptó una archivada en una transacción nueva';
  exception when check_violation then assert sqlerrm = 'transactions_category_type_mismatch';
  end;
  begin
    insert into public.frequent_transactions (
      financial_space_id, name, type, concept, payment_method, category_id
    ) values (space_id, 'Otra', 'expense', 'Compra', 'cash', category);
    raise exception 'Se aceptó una archivada en una plantilla nueva';
  exception when check_violation then assert sqlerrm = 'frequent_transactions_category_type_mismatch';
  end;

  insert into public.categories (financial_space_id, name, type)
    values (space_id, 'MATERIAL', 'expense') returning id into replacement;
  begin
    update public.categories set archived_at = null where id = category;
    raise exception 'Restaurar no debe duplicar nombres activos del mismo tipo';
  exception when unique_violation then null;
  end;
  update public.categories set archived_at = statement_timestamp() where id = replacement;
  update public.categories set archived_at = null where id = category;
  assert found, 'La restauración debe funcionar si el nombre está disponible';

  for n in 3..4 loop
    perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000' || n, true);
    assert exists (select from public.categories where id = category);
    update public.categories set archived_at = statement_timestamp() where id = category;
    assert not found, 'Solo owner y admin pueden archivar';
    begin
      insert into public.categories (financial_space_id, name, type)
        values (space_id, 'No permitida', 'income');
      raise exception 'Solo owner y admin pueden crear';
    exception when insufficient_privilege then null;
    end;
  end loop;

  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000005', true);
  perform public.create_financial_space('Catálogo B', 'personal');
  assert exists (select from public.categories where financial_space_id is null);
  assert not exists (select from public.categories where financial_space_id = space_id);
  update public.categories set name = 'Otro espacio' where id = category;
  assert not found, 'Un propietario ajeno no debe poder modificar la categoría';
end $$;
rollback;
\echo OK: permisos, aislamiento, historial, archivado y restauración de categorías.
