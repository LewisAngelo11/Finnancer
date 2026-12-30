begin;

-- Agregar espacio financiero activo al perfil.
alter table public.profiles
add column active_financial_space_id uuid
references public.financial_spaces(id)
on delete set null;

-- Permitir que los usuarios actualicen su espacio activo.
grant update (active_financial_space_id)
on public.profiles
to authenticated;

-- Índice para consultas por espacio activo.
create index idx_profiles_active_financial_space_id
on public.profiles (active_financial_space_id);

-- Inicializar espacios activos existentes.
update public.profiles p
set active_financial_space_id = (
    select fsm.financial_space_id
    from public.financial_space_memberships fsm
    where fsm.user_id = p.id
    order by fsm.created_at asc
    limit 1
);

commit;