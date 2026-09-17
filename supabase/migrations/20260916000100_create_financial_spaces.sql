begin;

create type public.financial_space_type as enum (
  'personal',
  'business'
);

create type public.financial_space_role as enum (
  'owner',
  'admin',
  'member',
  'viewer'
);

create table public.financial_spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type public.financial_space_type not null,
  base_currency text not null default 'MXN',
  created_by uuid default auth.uid()
    references auth.users (id) on delete set null,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  archived_at timestamptz,

  constraint financial_spaces_name_length check (
    char_length(name) between 1 and 80
  ),
  constraint financial_spaces_name_trimmed check (
    name = btrim(name)
  ),
  constraint financial_spaces_currency_format check (
    base_currency ~ '^[A-Z]{3}$'
  ),
  constraint financial_spaces_archive_date check (
    archived_at is null or archived_at >= created_at
  )
);

create table public.financial_space_memberships (
  id uuid primary key default gen_random_uuid(),
  financial_space_id uuid not null
    references public.financial_spaces (id) on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  role public.financial_space_role not null,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),

  constraint financial_space_memberships_user_space_unique
    unique (user_id, financial_space_id)
);

create index financial_spaces_created_by_idx
on public.financial_spaces (created_by);

create index financial_space_memberships_space_role_idx
on public.financial_space_memberships (financial_space_id, role);

create index financial_space_memberships_user_space_idx
on public.financial_space_memberships (user_id, financial_space_id);

comment on table public.financial_spaces is
  'Espacios independientes de finanzas personales o de negocio.';
comment on column public.financial_spaces.created_by is
  'Dato de auditoría. El acceso y la propiedad se determinan mediante membresías.';
comment on column public.financial_spaces.base_currency is
  'Código de moneda ISO 4217 de tres letras utilizado como moneda base del espacio.';
comment on table public.financial_space_memberships is
  'Relaciona usuarios de Supabase Auth con los espacios a los que pueden acceder.';
comment on column public.financial_space_memberships.role is
  'Rol fijo de autorización dentro del espacio: owner, admin, member o viewer.';

create function public.set_financial_space_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := statement_timestamp();
  return new;
end;
$$;

create trigger financial_spaces_set_updated_at
before update on public.financial_spaces
for each row execute function public.set_financial_space_updated_at();

create trigger financial_space_memberships_set_updated_at
before update on public.financial_space_memberships
for each row execute function public.set_financial_space_updated_at();

alter table public.financial_spaces enable row level security;
alter table public.financial_space_memberships enable row level security;

create function public.is_financial_space_member(target_space_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.financial_space_memberships
    where financial_space_id = target_space_id
      and user_id = (select auth.uid())
  );
$$;

create function public.has_financial_space_role(
  target_space_id uuid,
  allowed_roles public.financial_space_role[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.financial_space_memberships
    where financial_space_id = target_space_id
      and user_id = (select auth.uid())
      and role = any (allowed_roles)
  );
$$;

revoke all on type public.financial_space_type from public, anon, authenticated;
revoke all on type public.financial_space_role from public, anon, authenticated;
grant usage on type public.financial_space_type to authenticated;
grant usage on type public.financial_space_role to authenticated;

revoke all on table public.financial_spaces from public, anon, authenticated;
revoke all on table public.financial_space_memberships from public, anon, authenticated;

grant select on table public.financial_spaces to authenticated;
grant insert (name, type, base_currency)
  on public.financial_spaces to authenticated;
grant update (name, type, base_currency, archived_at)
  on public.financial_spaces to authenticated;

grant select on table public.financial_space_memberships to authenticated;
grant insert (financial_space_id, role)
  on public.financial_space_memberships to authenticated;

revoke all on function public.is_financial_space_member(uuid)
  from public, anon, authenticated;
revoke all on function public.has_financial_space_role(
  uuid,
  public.financial_space_role[]
) from public, anon, authenticated;
grant execute on function public.is_financial_space_member(uuid) to authenticated;
grant execute on function public.has_financial_space_role(
  uuid,
  public.financial_space_role[]
) to authenticated;

create policy financial_spaces_select_member
on public.financial_spaces for select to authenticated
using (
  created_by = (select auth.uid())
  or public.is_financial_space_member(id)
);

create policy financial_spaces_insert_creator
on public.financial_spaces for insert to authenticated
with check (created_by = (select auth.uid()));

create policy financial_spaces_update_admin
on public.financial_spaces for update to authenticated
using (
  public.has_financial_space_role(
    id,
    array['owner', 'admin']::public.financial_space_role[]
  )
)
with check (
  public.has_financial_space_role(
    id,
    array['owner', 'admin']::public.financial_space_role[]
  )
);

create policy financial_space_memberships_select_member
on public.financial_space_memberships for select to authenticated
using (public.is_financial_space_member(financial_space_id));

create policy financial_space_memberships_insert_initial_owner
on public.financial_space_memberships for insert to authenticated
with check (
  user_id = (select auth.uid())
  and role = 'owner'
  and exists (
    select 1
    from public.financial_spaces
    where id = financial_space_id
      and created_by = (select auth.uid())
  )
);

create function public.create_financial_space(
  space_name text,
  space_type public.financial_space_type,
  space_currency text default 'MXN'
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  new_space_id uuid;
begin
  insert into public.financial_spaces (name, type, base_currency)
  values (btrim(space_name), space_type, upper(space_currency))
  returning id into new_space_id;

  insert into public.financial_space_memberships (financial_space_id, role)
  values (new_space_id, 'owner');

  return new_space_id;
end;
$$;

revoke all on function public.create_financial_space(
  text,
  public.financial_space_type,
  text
) from public, anon, authenticated;
grant execute on function public.create_financial_space(
  text,
  public.financial_space_type,
  text
) to authenticated;

commit;
