begin;

create schema if not exists private;

create table public.profiles (
    id uuid not null,
    full_name text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint profiles_pkey
        primary key (id),

    constraint profiles_id_fkey
        foreign key (id)
        references auth.users(id)
        on delete RESTRICT,

    constraint profiles_full_name_check
        check (
            full_name ~ '[^[:space:]]'
            and char_length(full_name) <= 150
            and full_name = btrim(full_name)
        )
);

revoke all on table public.profiles
from public, anon, authenticated;

grant select
on table public.profiles
to authenticated;

grant update (full_name)
on table public.profiles
to authenticated;

-- Activas RLS en las tabla de profiles
alter table public.profiles
enable row level security;

-- Consultar el perfil propio de un usuario
create policy profiles_select_own
on public.profiles
for select
to authenticated
using (
    id = (select auth.uid())
);

create policy profiles_update_own
on public.profiles
for update
to authenticated
using (
    id = (select auth.uid())
)
with check (
    id = (select auth.uid())
);

-- Comprobar si dos usuarios comparten un espacio financiero
create or replace function private.shares_financial_space(
    p_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.financial_space_memberships me
        join public.financial_space_memberships other
            on me.financial_space_id = other.financial_space_id
        where me.user_id = (select auth.uid())
            and other.user_id = p_user_id
    );
$$;

-- Permisos
revoke all on function private.shares_financial_space(uuid)
from public, anon;

grant usage on schema private
to authenticated;

grant execute on function private.shares_financial_space(uuid)
to authenticated;

-- Consultar perfiles de integrantes de espacios compartidos
create policy profiles_select_shared_members
on public.profiles
for select
to authenticated
using (
    private.shares_financial_space(id)
);

create or replace function private.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, full_name)
    values (
        new.id,
        btrim(new.raw_user_meta_data ->> 'name')
    );

    return new;
end;
$$;


create trigger trg_create_user_profile
after insert on auth.users
for each row
execute function private.handle_new_user_profile();

revoke all on function private.handle_new_user_profile()
from public, anon, authenticated;

create or replace function private.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();

    return new;
end;
$$;

create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function private.set_profile_updated_at();

comment on trigger trg_profiles_updated_at on public.profiles is
'Actualiza updated_at antes de cada modificación del perfil.';

comment on policy profiles_select_own on public.profiles is
'Permite al usuario autenticado consultar su propio perfil.';

-- Eliminar la relación directa con auth.users
alter table public.transactions
drop constraint transactions_created_by_fkey;

-- Establecer la relación con public.profiles
alter table public.transactions
add constraint transactions_created_by_fkey
foreign key (created_by)
references public.profiles(id)
on delete set null;

commit;