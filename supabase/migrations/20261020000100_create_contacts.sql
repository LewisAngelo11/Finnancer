begin;

-- Persona física o persona moral. Null cuando el alta no lo especifica.
create type public.contact_person_type as enum (
  'individual',
  'organization'
);

-- Cliente, proveedor, o ambos.
create type public.contact_kind as enum (
  'client',
  'supplier',
  'both'
);

create type public.contact_status as enum (
  'active',
  'inactive'
);

-- Clientes y proveedores de un espacio. Razón social fiscal y régimen fiscal
-- llegan cuando el contacto se use para facturar.
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  financial_space_id uuid not null
    references public.financial_spaces (id) on delete cascade,
  name text not null,
  person_type public.contact_person_type,
  kind public.contact_kind not null,
  email text,
  phone text,
  rfc text,
  status public.contact_status not null default 'active',
  created_by uuid default auth.uid()
    references auth.users (id) on delete set null,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),

  constraint contacts_name_length check (
    char_length(name) between 1 and 120
  ),
  constraint contacts_name_trimmed check (
    name = btrim(name)
  ),
  -- Sin correo se guarda como null, nunca como texto vacío.
  constraint contacts_email_valid check (
    email is null
    or (
      char_length(email) between 3 and 120
      and email = btrim(email)
      and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    )
  ),
  constraint contacts_phone_valid check (
    phone is null
    or (
      char_length(phone) between 1 and 40
      and phone = btrim(phone)
    )
  ),
  -- 12 caracteres para persona moral y 13 para persona física.
  constraint contacts_rfc_valid check (
    rfc is null
    or (
      char_length(rfc) between 12 and 13
      and rfc = upper(rfc)
      and rfc ~ '^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$'
    )
  ),
  constraint contacts_rfc_matches_person_type check (
    rfc is null
    or person_type is null
    or (person_type = 'organization' and char_length(rfc) = 12)
    or (person_type = 'individual' and char_length(rfc) = 13)
  )
);

-- Un RFC activo no se repite dentro del mismo espacio.
create unique index contacts_space_active_rfc_unique
on public.contacts (financial_space_id, rfc)
where rfc is not null and status = 'active';

create index contacts_space_idx
on public.contacts (financial_space_id);

create index contacts_created_by_idx
on public.contacts (created_by);

comment on table public.contacts is
  'Clientes y proveedores de un espacio financiero.';
comment on column public.contacts.name is
  'Nombre de la persona o razón social con la que se reconoce al contacto.';
comment on column public.contacts.person_type is
  'individual = persona física. organization = persona moral. Null si no se especificó.';
comment on column public.contacts.kind is
  'client = cliente. supplier = proveedor. both = ambos.';
comment on column public.contacts.rfc is
  'RFC mexicano, en mayúsculas. Opcional hasta que se facture.';
comment on column public.contacts.status is
  'active = activo. inactive = inactivo. El alta siempre crea un contacto activo.';
comment on column public.contacts.created_by is
  'Dato de auditoría. El acceso se determina mediante las membresías del espacio.';

create trigger contacts_set_updated_at
before update on public.contacts
for each row execute function public.set_financial_space_updated_at();

alter table public.contacts enable row level security;

-- Los enum son objetos aparte de la tabla. Sin permiso sobre el tipo no se
-- puede leer ni guardar una columna de ese tipo.
-- revoke all quita ese permiso a todos (public), a las visitas sin sesión (anon)
-- y a quienes ya iniciaron sesión (authenticated).
-- grant usage lo devuelve solo a authenticated. anon no puede usar estos tipos.
-- Quien inició sesión puede usarlos al consultar o insertar, y además debe
-- cumplir las políticas del espacio financiero.
revoke all on type public.contact_person_type from public, anon, authenticated;
revoke all on type public.contact_kind from public, anon, authenticated;
revoke all on type public.contact_status from public, anon, authenticated;
grant usage on type public.contact_person_type to authenticated;
grant usage on type public.contact_kind to authenticated;
grant usage on type public.contact_status to authenticated;

-- Sin borrado. La inactivación se agregará cuando exista esa acción.
revoke all on table public.contacts from public, anon, authenticated;
grant select on table public.contacts to authenticated;
grant insert (
  financial_space_id, name, person_type, kind, email, phone, rfc
) on public.contacts to authenticated;

create policy contacts_select_member
on public.contacts for select to authenticated
using (public.is_financial_space_member(financial_space_id));

create policy contacts_insert_admin
on public.contacts for insert to authenticated
with check (
  public.has_financial_space_role(
    financial_space_id,
    array['owner', 'admin']::public.financial_space_role[]
  )
);

commit;
