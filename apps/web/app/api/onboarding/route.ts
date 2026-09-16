import { createClient } from "@/lib/supabase/server";
import { recommendPlan, type Plan, type Scope } from "@/lib/recommend-plan";
import { NextRequest } from "next/server";

const personalGoals = [
  "understand_spending",
  "save_consistently",
  "plan_future",
  "other",
] as const;

const businessTypes = [
  "independent",
  "small_business",
  "company",
  "other",
] as const;

const teamSizes = ["solo", "2_to_5", "6_to_10", "over_10"] as const;

type OnboardingRequest = {
  scope?: unknown;
  personalDetail?: unknown;
  businessDetail?: unknown;
  teamSize?: unknown;
  recommendedPlan?: unknown;
  selectedPlan?: unknown;
};

function isIndex(value: unknown, options: readonly unknown[]): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < options.length;
}

function isPlan(value: unknown): value is Plan {
  return value === "emprendedor" || value === "profesional";
}

function isScope(value: unknown): value is Scope {
  return value === "personal" || value === "negocio" || value === "ambas";
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return Response.json({ error: "No has iniciado sesión." }, { status: 401 });
  }

  let body: OnboardingRequest;
  try {
    const payload: unknown = await request.json();

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("Solicitud inválida.");
    }

    body = payload as OnboardingRequest;
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  if (!isScope(body.scope) || !isPlan(body.recommendedPlan) || !isPlan(body.selectedPlan)) {
    return Response.json({ error: "Datos de onboarding inválidos." }, { status: 400 });
  }

  const personalDetail = body.personalDetail;
  const businessDetail = body.businessDetail;
  const teamSize = body.teamSize;
  const personalIndex = isIndex(personalDetail, personalGoals)
    ? personalDetail
    : null;
  const businessIndex = isIndex(businessDetail, businessTypes)
    ? businessDetail
    : null;
  const teamIndex = isIndex(teamSize, teamSizes) ? teamSize : null;

  const personalRequired = body.scope === "personal" || body.scope === "ambas";
  const businessRequired = body.scope === "negocio" || body.scope === "ambas";

  if (
    (personalRequired && personalIndex === null) ||
    (!personalRequired && personalDetail !== null) ||
    (businessRequired && businessIndex === null) ||
    (!businessRequired && businessDetail !== null)
  ) {
    return Response.json({ error: "Respuestas de onboarding incompletas." }, { status: 400 });
  }

  const independent = businessIndex === 0;
  const teamRequired = businessRequired && !independent;

  if (
    (teamRequired && teamIndex === null) ||
    (!teamRequired && teamSize !== null)
  ) {
    return Response.json({ error: "Tamaño de equipo inválido." }, { status: 400 });
  }

  const recommendedPlan = recommendPlan({
    scope: body.scope,
    businessType: businessRequired ? businessIndex : null,
    teamSize: teamRequired ? teamIndex : null,
  });

  if (body.recommendedPlan !== recommendedPlan) {
    return Response.json({ error: "La recomendación no coincide." }, { status: 400 });
  }

  const { error } = await supabase.from("user_onboarding").insert({
    scope: body.scope,
    personal_goal: personalIndex === null ? null : personalGoals[personalIndex],
    business_type: businessIndex === null ? null : businessTypes[businessIndex],
    team_size: teamIndex === null ? null : teamSizes[teamIndex],
    recommended_plan: recommendedPlan,
    selected_plan: body.selectedPlan,
  });

  if (error) {
    if (error.code === "23505") {
      return Response.json(
        { error: "El onboarding ya fue completado." },
        { status: 409 },
      );
    }

    return Response.json({ error: "No se pudo guardar el onboarding." }, { status: 500 });
  }

  return Response.json({ completed: true });
}
