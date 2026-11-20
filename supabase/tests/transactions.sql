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

begin;

insert into auth.users values
  ('00000000-0000-0000-0000-000000000001');

create function public.expect_tx_error(query text, expected_state text)
returns void language plpgsql as $$
begin
  begin
    execute query;
  exception when others then
    if sqlstate = expected_state then
      return;
    end if;
    raise exception 'Esperado %, obtuvo %: %', expected_state, sqlstate, sqlerrm;
  end;
  raise exception 'La operación debía fallar con %: %', expected_state, query;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000001', true);

select public.create_financial_space('Tx Lab', 'business');

do $$
declare
  v_space_id uuid;
  v_cash_id uuid;
  v_bank_id uuid;
  v_income_cat uuid;
  v_expense_cat uuid;
  v_client_id uuid;
  v_supplier_id uuid;
  v_income_id uuid;
  v_expense_id uuid;
  v_pending_expense_id uuid;
begin
  select id into v_space_id
  from public.financial_spaces
  where name = 'Tx Lab';

  insert into public.financial_accounts (
    financial_space_id, name, type, opening_balance, opening_balance_date
  ) values (
    v_space_id, 'Caja', 'cash', 500.00, current_date
  ) returning id into v_cash_id;

  insert into public.financial_accounts (
    financial_space_id, name, type, opening_balance, opening_balance_date
  ) values (
    v_space_id, 'BBVA', 'bank', 1000.00, current_date
  ) returning id into v_bank_id;

  select id into v_income_cat
  from public.categories
  where financial_space_id is null
    and type = 'income'
    and name = 'Ventas'
  limit 1;

  select id into v_expense_cat
  from public.categories
  where financial_space_id is null
    and type = 'expense'
    and name = 'Alimentación'
  limit 1;

  assert v_income_cat is not null;
  assert v_expense_cat is not null;

  insert into public.contacts (
    financial_space_id, name, kind
  ) values (
    v_space_id, 'Cliente Demo', 'client'
  ) returning id into v_client_id;

  insert into public.contacts (
    financial_space_id, name, kind
  ) values (
    v_space_id, 'Proveedor Demo', 'supplier'
  ) returning id into v_supplier_id;

  -- Ingreso pending válido.
  insert into public.transactions (
    financial_space_id, type, concept, payment_method,
    amount, occurred_at, category_id, status
  ) values (
    v_space_id, 'income', 'Venta pendiente', 'cash',
    100.00, now(), v_income_cat, 'pending'
  );

  -- Ingreso collected sin cuenta destino → falla.
  perform public.expect_tx_error(format($q$
    insert into public.transactions (
      financial_space_id, type, concept, payment_method,
      amount, occurred_at, category_id, status
    ) values (
      %L, 'income', 'Cobrado sin cuenta', 'cash',
      50.00, now(), %L, 'collected'
    )
  $q$, v_space_id, v_income_cat), '23514');

  -- Ingreso collected válido.
  insert into public.transactions (
    financial_space_id, type, concept, payment_method,
    amount, occurred_at, to_account_id, category_id, contact_id, status
  ) values (
    v_space_id, 'income', 'Venta cobrada', 'cash',
    200.00, now(), v_cash_id, v_income_cat, v_client_id, 'collected'
  ) returning id into v_income_id;

  -- Categoría de gasto en ingreso → falla.
  perform public.expect_tx_error(format($q$
    insert into public.transactions (
      financial_space_id, type, concept, payment_method,
      amount, occurred_at, category_id, status
    ) values (
      %L, 'income', 'Cat incorrecta', 'cash',
      10.00, now(), %L, 'pending'
    )
  $q$, v_space_id, v_expense_cat), '23514');

  -- Contacto supplier en ingreso → falla.
  perform public.expect_tx_error(format($q$
    insert into public.transactions (
      financial_space_id, type, concept, payment_method,
      amount, occurred_at, category_id, contact_id, status
    ) values (
      %L, 'income', 'Contacto incorrecto', 'cash',
      10.00, now(), %L, %L, 'pending'
    )
  $q$, v_space_id, v_income_cat, v_supplier_id), '23514');

  -- Transfer con categoría → falla.
  perform public.expect_tx_error(format($q$
    insert into public.transactions (
      financial_space_id, type, concept, amount, occurred_at,
      from_account_id, to_account_id, category_id, status
    ) values (
      %L, 'transfer', 'Transfer inválida', 10.00, now(),
      %L, %L, %L, 'pending'
    )
  $q$, v_space_id, v_cash_id, v_bank_id, v_income_cat), '23514');

  -- Pago cash con cuenta bank → falla.
  perform public.expect_tx_error(format($q$
    insert into public.transactions (
      financial_space_id, type, concept, payment_method,
      amount, occurred_at, from_account_id, category_id, status
    ) values (
      %L, 'expense', 'Cash vs bank', 'cash',
      10.00, now(), %L, %L, 'paid'
    )
  $q$, v_space_id, v_bank_id, v_expense_cat), '23514');

  -- Gasto paid que deja cash negativo → falla (cash=700 tras ingreso 200; gasto 800).
  perform public.expect_tx_error(format($q$
    insert into public.transactions (
      financial_space_id, type, concept, payment_method,
      amount, occurred_at, from_account_id, category_id, status
    ) values (
      %L, 'expense', 'Sobregiro', 'cash',
      800.00, now(), %L, %L, 'paid'
    )
  $q$, v_space_id, v_cash_id, v_expense_cat), '23514');

  -- Gasto paid válido dentro del saldo.
  insert into public.transactions (
    financial_space_id, type, concept, payment_method,
    amount, occurred_at, from_account_id, category_id, contact_id, status
  ) values (
    v_space_id, 'expense', 'Comida', 'cash',
    100.00, now(), v_cash_id, v_expense_cat, v_supplier_id, 'paid'
  ) returning id into v_expense_id;

  -- Soft edit en liquidado OK.
  update public.transactions
  set notes = 'Nota blanda'
  where id = v_expense_id;

  assert (
    select notes = 'Nota blanda'
    from public.transactions
    where id = v_expense_id
  );

  -- Campo duro en liquidado → falla.
  perform public.expect_tx_error(format($q$
    update public.transactions
    set amount = 50.00
    where id = %L
  $q$, v_expense_id), '23514');

  -- Cancelar liquidado → falla.
  perform public.expect_tx_error(format($q$
    update public.transactions
    set status = 'cancelled'
    where id = %L
  $q$, v_expense_id), '23514');

  -- Pending sí se puede cancelar.
  insert into public.transactions (
    financial_space_id, type, concept, payment_method,
    amount, occurred_at, category_id, status
  ) values (
    v_space_id, 'expense', 'Por cancelar', 'cash',
    20.00, now(), v_expense_cat, 'pending'
  ) returning id into v_pending_expense_id;

  update public.transactions
  set status = 'cancelled'
  where id = v_pending_expense_id;

  assert (
    select status = 'cancelled'
    from public.transactions
    where id = v_pending_expense_id
  );

  -- Reactivar cancelled → falla.
  perform public.expect_tx_error(format($q$
    update public.transactions
    set status = 'pending'
    where id = %L
  $q$, v_pending_expense_id), '23514');

  -- Transfer completed válida cash → bank.
  insert into public.transactions (
    financial_space_id, type, concept, amount, occurred_at,
    from_account_id, to_account_id, status
  ) values (
    v_space_id, 'transfer', 'Retiro a banco', 50.00, now(),
    v_cash_id, v_bank_id, 'completed'
  );

  raise notice 'transactions tests OK';
end $$;

rollback;
