begin;

create function public.complete_onboarding_with_financial_space(
  onboarding_scope text,
  onboarding_personal_goal text,
  onboarding_business_type text,
  onboarding_team_size text,
  onboarding_recommended_plan text,
  onboarding_selected_plan text,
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
  insert into public.user_onboarding (
    scope,
    personal_goal,
    business_type,
    team_size,
    recommended_plan,
    selected_plan
  )
  values (
    onboarding_scope,
    onboarding_personal_goal,
    onboarding_business_type,
    onboarding_team_size,
    onboarding_recommended_plan,
    onboarding_selected_plan
  );

  select public.create_financial_space(
    space_name,
    space_type,
    space_currency
  ) into new_space_id;

  return new_space_id;
end;
$$;

comment on function public.complete_onboarding_with_financial_space(
  text,
  text,
  text,
  text,
  text,
  text,
  text,
  public.financial_space_type,
  text
) is
  'Finaliza el onboarding y crea el primer espacio con su membresía owner en una sola transacción.';

revoke all on function public.complete_onboarding_with_financial_space(
  text,
  text,
  text,
  text,
  text,
  text,
  text,
  public.financial_space_type,
  text
) from public, anon, authenticated;

grant execute on function public.complete_onboarding_with_financial_space(
  text,
  text,
  text,
  text,
  text,
  text,
  text,
  public.financial_space_type,
  text
) to authenticated;

commit;
