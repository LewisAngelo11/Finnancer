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
  financialSpaceName?: unknown;
  financialSpaceType?: unknown;
};

type FinancialSpaceType = "personal" | "business";

function isIndex(value: unknown, options: readonly unknown[]): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < options.length;
}

function isPlan(value: unknown): value is Plan {
  return value === "personal" || value === "emprendedor" || value === "profesional";
}

function isScope(value: unknown): value is Scope {
  return value === "personal" || value === "negocio" || value === "ambas";
}

function isFinancialSpaceType(value: unknown): value is FinancialSpaceType {
  return value === "personal" || value === "business";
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

  if (
    typeof body.financialSpaceName !== "string" ||
    !isFinancialSpaceType(body.financialSpaceType)
  ) {
    return Response.json({ error: "Espacio financiero inválido." }, { status: 400 });
  }

  const financialSpaceName = body.financialSpaceName.trim();
  if (financialSpaceName.length === 0 || financialSpaceName.length > 80) {
    return Response.json(
      { error: "El nombre del espacio debe tener entre 1 y 80 caracteres." },
      { status: 400 },
    );
  }

  const financialSpaceType: FinancialSpaceType =
    body.scope === "personal"
      ? "personal"
      : body.scope === "negocio"
        ? "business"
        : body.financialSpaceType;

  if (body.financialSpaceType !== financialSpaceType) {
    return Response.json(
      { error: "El tipo de espacio no coincide con el onboarding." },
      { status: 400 },
    );
  }

  const { data: financialSpaceId, error } = await supabase.rpc(
    "complete_onboarding_with_financial_space",
    {
      onboarding_scope: body.scope,
      onboarding_personal_goal:
        personalIndex === null ? null : personalGoals[personalIndex],
      onboarding_business_type:
        businessIndex === null ? null : businessTypes[businessIndex],
      onboarding_team_size: teamIndex === null ? null : teamSizes[teamIndex],
      onboarding_recommended_plan: recommendedPlan,
      onboarding_selected_plan: body.selectedPlan,
      space_name: financialSpaceName,
      space_type: financialSpaceType,
      space_currency: "MXN",
    },
  );

  if (error) {
    if (error.code === "23505") {
      return Response.json(
        { error: "El onboarding ya fue completado." },
        { status: 409 },
      );
    }

    return Response.json(
      { error: "No se pudo crear el espacio financiero." },
      { status: 500 },
    );
  }

  return Response.json({
    completed: true,
    financialSpaceId,
  });
}
