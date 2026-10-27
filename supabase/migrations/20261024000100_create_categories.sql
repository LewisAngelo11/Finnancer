begin;

-- Ingreso o gasto. El tipo se fija al crear la categoría y no se puede cambiar.
-- Las transferencias entre cuentas no usan este catálogo.
create type public.category_type as enum (
  'income',
  'expense'
);

-- financial_space_id null = categoría global predefinida, compartida por todos
-- los espacios. Con espacio = categoría personalizada de ese espacio.
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  financial_space_id uuid
    references public.financial_spaces (id) on delete cascade,
  name text not null,
  description text,
  type public.category_type not null,
  created_by uuid default auth.uid()
    references auth.users (id) on delete set null,
  created_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  -- null = activa. Archivar conserva la fila en lugar de borrarla.
  archived_at timestamptz,

  constraint categories_name_length check (
    char_length(name) between 1 and 120
  ),
  constraint categories_name_trimmed check (
    name = btrim(name)
  ),
  -- Sin descripción se guarda como null, nunca como texto vacío.
  constraint categories_description_valid check (
    description is null
    or (
      char_length(description) between 1 and 280
      and description = btrim(description)
    )
  ),
  constraint categories_archive_date check (
    archived_at is null or archived_at >= created_at
  ),
  -- Una global no tiene creador. Una personalizada puede quedar sin created_by
  -- si después se elimina al usuario.
  constraint categories_global_without_creator check (
    financial_space_id is not null or created_by is null
  )
);

-- Globales activas: un nombre por tipo, sin distinguir mayúsculas.
-- Archivada libera el nombre.
create unique index categories_global_active_name_unique
on public.categories (type, lower(name))
where financial_space_id is null and archived_at is null;

-- Personalizadas activas: un nombre por espacio y tipo, sin distinguir mayúsculas.
-- Null no choca consigo mismo en un índice único, por eso las globales van aparte.
create unique index categories_space_active_name_unique
on public.categories (financial_space_id, type, lower(name))
where financial_space_id is not null and archived_at is null;

create index categories_space_idx
on public.categories (financial_space_id);

create index categories_created_by_idx
on public.categories (created_by);

comment on table public.categories is
  'Categorías de ingresos y gastos. Globales si financial_space_id es null; personalizadas si pertenece a un espacio.';
comment on column public.categories.financial_space_id is
  'Null = categoría global predefinida, compartida. Con valor = categoría personalizada de ese espacio.';
comment on column public.categories.type is
  'income = ingreso. expense = gasto. Se asigna al crear y no cambia.';
comment on column public.categories.description is
  'Descripción opcional. Null cuando la categoría no tiene una.';
comment on column public.categories.archived_at is
  'Fecha de archivo. La fila se conserva. No se elimina.';
comment on column public.categories.created_by is
  'Auditoría. Null en las globales y cuando el usuario creador ya no existe. No distingue el tipo de categoría.';

-- La función solo asigna new.updated_at. Sirve para esta tabla.
create trigger categories_set_updated_at
before update on public.categories
for each row execute function public.set_financial_space_updated_at();

-- El catálogo entra antes del trigger. Después, nadie puede insertar ni
-- modificar una global, ni dejar financial_space_id en null.
-- No actualiza filas existentes. Si el nombre activo ya está, no inserta otra.
insert into public.categories (
  financial_space_id, name, description, type, created_by
)
select null, seed.name, null, seed.type::public.category_type, null
from (
  values
    ('Salario', 'income'),
    ('Ventas', 'income'),
    ('Servicios profesionales', 'income'),
    ('Comisiones', 'income'),
    ('Bonificaciones', 'income'),
    ('Rentas recibidas', 'income'),
    ('Intereses ganados', 'income'),
    ('Dividendos', 'income'),
    ('Ayudas y regalos', 'income'),
    ('Otros ingresos', 'income'),
    ('Vivienda y alquiler', 'expense'),
    ('Servicios del hogar', 'expense'),
    ('Alimentación', 'expense'),
    ('Restaurantes', 'expense'),
    ('Transporte', 'expense'),
    ('Combustible y mantenimiento', 'expense'),
    ('Salud', 'expense'),
    ('Educación', 'expense'),
    ('Entretenimiento', 'expense'),
    ('Compras personales', 'expense'),
    ('Cuidado personal', 'expense'),
    ('Viajes', 'expense'),
    ('Suscripciones', 'expense'),
    ('Seguros', 'expense'),
    ('Comisiones bancarias', 'expense'),
    ('Intereses de deudas', 'expense'),
    ('Materiales e inventario', 'expense'),
    ('Equipo y herramientas', 'expense'),
    ('Software y servicios digitales', 'expense'),
    ('Marketing y publicidad', 'expense'),
    ('Servicios profesionales', 'expense'),
    ('Nómina y personal', 'expense'),
    ('Renta de local u oficina', 'expense'),
    ('Envíos y logística', 'expense'),
    ('Mantenimiento y reparaciones', 'expense'),
    ('Impuestos y contribuciones', 'expense'),
    ('Otros gastos', 'expense')
) as seed(name, type)
where not exists (
  select 1
  from public.categories as existing
  where existing.financial_space_id is null
    and existing.archived_at is null
    and existing.type = seed.type::public.category_type
    and lower(existing.name) = lower(seed.name)
);

-- Impide crear o editar globales, y convertir una personalizada en global.
-- No consulta auth.uid(): la sesión vacía no abre una excepción.
create function public.reject_client_global_category_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and new.financial_space_id is null then
    raise exception 'categories_global_insert_forbidden'
      using errcode = '42501';
  end if;

  if tg_op = 'UPDATE' and (
    old.financial_space_id is null or new.financial_space_id is null
  ) then
    raise exception 'categories_global_update_forbidden'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger categories_reject_client_global_write
before insert or update on public.categories
for each row execute function public.reject_client_global_category_write();

alter table public.categories enable row level security;

revoke all on type public.category_type from public, anon, authenticated;
grant usage on type public.category_type to authenticated;

-- Sin acceso anónimo ni borrado. Las categorías se archivan.
revoke all on table public.categories from public, anon, authenticated;
grant select on table public.categories to authenticated;
grant insert (
  financial_space_id, name, description, type
) on public.categories to authenticated;
-- Sin financial_space_id, type, created_by ni created_at.
-- updated_at lo renueva el trigger.
grant update (
  name, description, archived_at
) on public.categories to authenticated;

revoke all on function public.reject_client_global_category_write()
  from public, anon, authenticated;

-- Globales: cualquier autenticado. Personalizadas: solo miembros del espacio.
create policy categories_select_visible
on public.categories for select to authenticated
using (
  financial_space_id is null
  or public.is_financial_space_member(financial_space_id)
);

-- Solo una personalizada, y solo owner o admin de ese espacio.
create policy categories_insert_admin
on public.categories for insert to authenticated
with check (
  financial_space_id is not null
  and public.has_financial_space_role(
    financial_space_id,
    array['owner', 'admin']::public.financial_space_role[]
  )
);

-- Una global no entra en using. with check impide convertir una personalizada en global.
create policy categories_update_admin
on public.categories for update to authenticated
using (
  financial_space_id is not null
  and public.has_financial_space_role(
    financial_space_id,
    array['owner', 'admin']::public.financial_space_role[]
  )
)
with check (
  financial_space_id is not null
  and public.has_financial_space_role(
    financial_space_id,
    array['owner', 'admin']::public.financial_space_role[]
  )
);

commit;
