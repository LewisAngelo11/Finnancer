begin;

-- Tipos disponibles en el formulario "Agregar cuenta".
create type public.financial_account_type as enum (
  'bank',
  'cash',
  'savings',
  'other'
);

-- Cuentas donde existe o se mueve el dinero. No es el Plan de cuentas contable.
create table public.financial_accounts (
  id uuid primary key default gen_random_uuid(),
  financial_space_id uuid not null
    references public.financial_spaces (id) on delete cascade,
  name text not null,
  institution text,
  type public.financial_account_type not null,
  currency text not null default 'MXN',
  last_four text,
  opening_balance numeric(14, 2) not null,
  opening_balance_date date not null,
  created_by uuid default auth.uid()
    references auth.users (id) on delete set null,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  -- null = activa. Archivar conserva el historial en lugar de borrar.
  archived_at timestamptz,

  constraint financial_accounts_name_length check (
    char_length(name) between 1 and 80
  ),
  constraint financial_accounts_name_trimmed check (
    name = btrim(name)
  ),
  -- Sin institución se guarda como null, nunca como texto vacío.
  constraint financial_accounts_institution_valid check (
    institution is null
    or (
      char_length(institution) between 1 and 80
      and institution = btrim(institution)
    )
  ),
  -- Por ahora solo MXN. Ampliar en una migración posterior.
  constraint financial_accounts_currency_supported check (
    currency = 'MXN'
  ),
  -- Texto para conservar ceros iniciales, por ejemplo "0482".
  constraint financial_accounts_last_four_format check (
    last_four is null or last_four ~ '^[0-9]{4}$'
  ),
  constraint financial_accounts_last_four_type check (
    last_four is null or type in ('bank', 'savings')
  ),
  -- El efectivo no puede ser negativo; las demás cuentas sí (por ejemplo, sobregiro).
  constraint financial_accounts_cash_non_negative check (
    type <> 'cash' or opening_balance >= 0
  ),
  constraint financial_accounts_archive_date check (
    archived_at is null or archived_at >= created_at
  )
);

-- Nombre único entre las cuentas activas de un espacio, sin distinguir mayúsculas.
-- Una cuenta archivada libera su nombre.
create unique index financial_accounts_space_active_name_unique
on public.financial_accounts (financial_space_id, lower(name))
where archived_at is null;

create index financial_accounts_space_idx
on public.financial_accounts (financial_space_id);

create index financial_accounts_created_by_idx
on public.financial_accounts (created_by);

comment on table public.financial_accounts is
  'Cuentas financieras de un espacio: bancos, efectivo, ahorro u otras. No representa el Plan de cuentas.';
comment on column public.financial_accounts.opening_balance is
  'Saldo al comenzar a registrar la cuenta en Finnancer. El saldo actual se calculará a partir de los movimientos.';
comment on column public.financial_accounts.opening_balance_date is
  'Fecha desde la que Finnancer calcula los movimientos de la cuenta.';
comment on column public.financial_accounts.archived_at is
  'Fecha de archivo. Las cuentas archivadas conservan su historial y no se eliminan.';
comment on column public.financial_accounts.created_by is
  'Dato de auditoría. El acceso se determina mediante las membresías del espacio.';

-- Reutiliza la función existente que solo renueva updated_at.
create trigger financial_accounts_set_updated_at
before update on public.financial_accounts
for each row execute function public.set_financial_space_updated_at();

-- Trigger en lugar de check: un check no debe depender de la fecha actual.
-- current_date usa la zona horaria de la base (UTC); el endpoint valida con la hora de México.
create function public.validate_financial_account_opening_balance_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.opening_balance_date > current_date then
    raise exception 'financial_accounts_opening_balance_date_not_future'
      using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger financial_accounts_validate_opening_balance_date
before insert or update of opening_balance_date on public.financial_accounts
for each row execute function public.validate_financial_account_opening_balance_date();

alter table public.financial_accounts enable row level security;

-- Sin acceso anónimo ni borrado: las cuentas se archivan.
revoke all on type public.financial_account_type from public, anon, authenticated;
grant usage on type public.financial_account_type to authenticated;

revoke all on table public.financial_accounts from public, anon, authenticated;
grant select on table public.financial_accounts to authenticated;
grant insert (
  financial_space_id, name, institution, type, currency,
  last_four, opening_balance, opening_balance_date
) on public.financial_accounts to authenticated;
-- financial_space_id no es editable: una cuenta no puede moverse a otro espacio.
grant update (
  name, institution, type, currency, last_four,
  opening_balance, opening_balance_date, archived_at
) on public.financial_accounts to authenticated;

-- Cualquier miembro del espacio puede consultar sus cuentas.
create policy financial_accounts_select_member
on public.financial_accounts for select to authenticated
using (public.is_financial_space_member(financial_space_id));

-- Solo owner y admin pueden crear, editar y archivar.
create policy financial_accounts_insert_admin
on public.financial_accounts for insert to authenticated
with check (
  public.has_financial_space_role(
    financial_space_id,
    array['owner', 'admin']::public.financial_space_role[]
  )
);

create policy financial_accounts_update_admin
on public.financial_accounts for update to authenticated
using (
  public.has_financial_space_role(
    financial_space_id,
    array['owner', 'admin']::public.financial_space_role[]
  )
)
with check (
  public.has_financial_space_role(
    financial_space_id,
    array['owner', 'admin']::public.financial_space_role[]
  )
);

commit;
