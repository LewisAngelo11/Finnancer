begin;

create table public.user_onboarding (
  user_id uuid primary key default auth.uid()
    references auth.users (id) on delete cascade,
  scope text not null check (scope in ('personal', 'negocio', 'ambas')),
  personal_goal text check (personal_goal in (
    'understand_spending', 'save_consistently', 'plan_future', 'other'
  )),
  business_type text check (business_type in (
    'independent', 'small_business', 'company', 'other'
  )),
  team_size text check (team_size in ('solo', '2_to_5', '6_to_10', 'over_10')),
  recommended_plan text not null check (recommended_plan in ('emprendedor', 'profesional')),
  selected_plan text not null check (selected_plan in ('emprendedor', 'profesional')),
  questionnaire_version integer not null default 1 check (questionnaire_version > 0),
  completed_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),

  constraint user_onboarding_personal_answers check (
    (scope in ('personal', 'ambas') and personal_goal is not null)
    or (scope = 'negocio' and personal_goal is null)
  ),
  constraint user_onboarding_business_answers check (
    (scope in ('negocio', 'ambas') and business_type is not null)
    or (scope = 'personal' and business_type is null)
  ),
  constraint user_onboarding_team_answer check (
    case when business_type is null or business_type = 'independent'
      then team_size is null
      else team_size is not null
    end
  )
);

comment on table public.user_onboarding is
  'Cuestionario finalizado: un registro por usuario. No almacena borradores ni preferencias del Panel.';
comment on column public.user_onboarding.selected_plan is
  'Preferencia elegida durante el onboarding. No concede una suscripción, prueba ni permisos de pago.';
comment on column public.user_onboarding.completed_at is
  'Primera finalización, asignada por la base de datos y conservada al actualizar respuestas.';

create function public.set_user_onboarding_timestamps()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.completed_at := old.completed_at;
  new.updated_at := statement_timestamp();
  return new;
end;
$$;

create trigger user_onboarding_timestamps
before update on public.user_onboarding
for each row execute function public.set_user_onboarding_timestamps();

alter table public.user_onboarding enable row level security;

-- Ningún acceso anónimo. Los usuarios no pueden asignar fechas ni cambiar el propietario.
revoke all on table public.user_onboarding from public, anon, authenticated;
grant select on table public.user_onboarding to authenticated;
grant insert (
  user_id, scope, personal_goal, business_type, team_size,
  recommended_plan, selected_plan, questionnaire_version
) on public.user_onboarding to authenticated;
grant update (
  scope, personal_goal, business_type, team_size,
  recommended_plan, selected_plan, questionnaire_version
) on public.user_onboarding to authenticated;

create policy user_onboarding_select_own
on public.user_onboarding for select to authenticated
using ((select auth.uid()) = user_id);

create policy user_onboarding_insert_own
on public.user_onboarding for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy user_onboarding_update_own
on public.user_onboarding for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

commit;
