export type Scope = "personal" | "negocio" | "ambas";
export type Plan = "personal" | "emprendedor" | "profesional";

export type OnboardingAnswers = {
  scope: Scope;
  businessType: number | null;
  teamSize: number | null;
};

const BUSINESS_SCORE = [0, 1, 2, 1];
const TEAM_SCORE = [0, 1, 2, 3];

export function recommendPlan(answers: OnboardingAnswers): Plan {
  if (answers.scope === "personal") return "personal";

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
  personal: {
    name: "Personal",
    price: "$0 MXN",
    period: "/mes",
    description:
      "Para administrar tus finanzas o las de tu negocio de forma individual.",
    cta: "Empezar gratis con Personal",
    note: "Sin colaboradores · cambia de plan cuando crezcas",
    features: [
      "1 espacio financiero",
      "Cuentas, contactos y transacciones",
      "Transacciones frecuentes",
      "Programaciones asistidas",
      "Facturas y compromisos financieros",
      "Conciliación bancaria básica",
      "Dashboard y reportes básicos",
    ],
  },
  emprendedor: {
    name: "Emprendedor",
    price: "$199 MXN",
    period: "/mes",
    description:
      "Para freelancers y pequeños negocios que necesitan colaborar y automatizar.",
    cta: "Continuar con Emprendedor",
    note: "",
    features: [
      "Todo lo esencial de Personal",
      "Múltiples espacios financieros",
      "Colaboración con tu equipo",
      "Programaciones automáticas",
      "Conciliación asistida avanzada",
      "Reglas de conciliación personalizadas",
      "Reportes intermedios y Excel",
    ],
  },
  profesional: {
    name: "Profesional",
    price: "$499 MXN",
    period: "/mes",
    description:
      "Para empresas que necesitan control, automatización avanzada y contabilidad.",
    cta: "Continuar con Profesional",
    note: "Incluye contabilidad formal",
    features: [
      "Todo lo incluido en Emprendedor",
      "Mayor capacidad de espacios y colaboradores",
      "Conciliación bancaria automática",
      "Reglas avanzadas de conciliación",
      "Dashboard y reportes avanzados",
      "Contabilidad formal",
      "Análisis financiero más profundo",
    ],
  },
};
