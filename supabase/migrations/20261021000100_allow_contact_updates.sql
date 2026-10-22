begin;

-- La edición guarda lo que el formulario puede cambiar:
-- nombre, tipo de persona, tipo de contacto, correo, teléfono y RFC.
-- id no se toca: identifica la fila.
-- financial_space_id no se toca: el contacto sigue en su espacio.
-- status no se toca: inactivar o activar será otra acción.
-- created_by y created_at son auditoría. updated_at lo actualiza el trigger.
grant update (
  name,
  person_type,
  kind,
  email,
  phone,
  rfc
) on public.contacts to authenticated;

-- Solo owner y admin del espacio pueden editar.
-- using exige que la fila actual sea de su espacio.
-- with check exige que la fila, ya editada, siga en un espacio suyo.
create policy contacts_update_admin
on public.contacts for update to authenticated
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
