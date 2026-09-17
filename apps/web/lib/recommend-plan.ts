export type Scope = "personal" | "negocio" | "ambas";
export type Plan = "emprendedor" | "profesional";

export type OnboardingAnswers = {
  scope: Scope;
  businessType: number | null;
  teamSize: number | null;
};

const BUSINESS_SCORE = [0, 1, 2, 1];
const TEAM_SCORE = [0, 1, 2, 3];

export function recommendPlan(answers: OnboardingAnswers): Plan {
  if (answers.scope === "personal") return "emprendedor";

  const scopeScore = answers.scope === "ambas" ? 2 : 1;
  const businessScore =
    answers.businessType === null ? 0 : (BUSINESS_SCORE[answers.businessType] ?? 0);
  const teamScore =
    answers.teamSize === null ? 0 : (TEAM_SCORE[answers.teamSize] ?? 0);

  return scopeScore + businessScore + teamScore >= 4 ? "profesional" : "emprendedor";
}

export const PLANS: Record<
  Plan,
  {
    name: string;
    price: string;
    period: string;
    description: string;
    cta: string;
    note: string;
    features: string[];
  }
> = {
  emprendedor: {
    name: "Emprendedor",
    price: "$0 MXN",
    period: "/mes",
    description: "Para organizar tus finanzas o empezar con tu negocio.",
    cta: "Empezar gratis con Emprendedor",
    note: "",
    features: [
      "Hasta 20 facturas mensuales",
      "Conciliación manual y asistida",
      // "Reporte de flujo de caja",
      "2 Espacios Financieros",
      "Hasta 5 invitados en total",
      "Soporte por email",
    ],
  },
  profesional: {
    name: "Profesional",
    price: "$699 MXN",
    period: "/mes",
    description: "Para negocios que necesitan más herramientas y automatización.",
    cta: "Probar por 14 días gratis",
    note: "Sin tarjeta de crédito · cancela cuando quieras",
    features: [
      "Facturas ilimitadas",
      "Conciliación manual, asistida y automática",
      "Automatizaciones avanzadas",
      // "Declaraciones de impuestos",
      "Hasta 5 Espacios Financieros",
      "Hasta 15 invitados en total",
      "Soporte prioritario",
    ],
  },
};
