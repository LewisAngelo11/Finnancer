begin;

create or replace function public.create_financial_space(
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
    -- Obtener y validar el usuario autenticado.
    if (select auth.uid()) is null then
        raise exception 'No autorizado.'
            using errcode = '28000';
    end if;

    if space_name is null
        or char_length(btrim(space_name)) not between 1 and 80 then
        raise exception 'El nombre del espacio no es válido.'
            using errcode = '22023';
    end if;

    if space_type is null then
        raise exception 'El tipo de espacio no es válido.'
            using errcode = '22023';
    end if;

    if space_currency is null
        or upper(space_currency) !~ '^[A-Z]{3}$' then
        raise exception 'La moneda no es válida.'
            using errcode = '22023';
    end if;

    -- Crear espacio financiero.
    insert into public.financial_spaces (name, type, base_currency)
    values (btrim(space_name), space_type, upper(space_currency))
    returning id into new_space_id;

    -- Crear membresía inicial del propietario.
    insert into public.financial_space_memberships (financial_space_id, role)
    values (new_space_id, 'owner');

    -- Establecer el nuevo espacio como activo.
    update public.profiles
    set active_financial_space_id = new_space_id
    where id = (select auth.uid());

    if not found then
        raise exception 'No se encontró el perfil del usuario.'
            using errcode = 'P0002';
    end if;

    return new_space_id;
end;
$$;

-- Permisos de ejecución.
revoke all on function public.create_financial_space(text, public.financial_space_type, text)
from public, anon, authenticated;

grant execute on function public.create_financial_space(text, public.financial_space_type, text) 
to authenticated;

commit;