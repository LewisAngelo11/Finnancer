begin;

drop policy if exists financial_spaces_update_admin
on public.financial_spaces;

create policy financial_spaces_update_owner
on public.financial_spaces for update to authenticated
using (
  public.has_financial_space_role(
    id,
    array['owner']::public.financial_space_role[]
  )
)
with check (
  public.has_financial_space_role(
    id,
    array['owner']::public.financial_space_role[]
  )
);

comment on policy financial_spaces_update_owner on public.financial_spaces is
  'Solo una membresía owner puede modificar los datos del espacio financiero.';

commit;
