"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  Compass,
  Home,
  Layers,
  Loader2,
  MoreHorizontal,
  PiggyBank,
  Sparkles,
  Store,
  TrendingUp,
  User,
  UserPlus,
  Users,
  UsersRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { markSessionActive } from "@/lib/session";
import { completeOnboarding } from "@/lib/services/onboarding";
import {
  PLANS,
  recommendPlan,
  type Plan,
  type Scope,
} from "@/lib/recommend-plan";

type StepStatus = "done" | "active" | "upcoming";
type FinancialSpaceType = "personal" | "business";

const scopeOptions: {
  value: Scope;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: "personal",
    label: "Mis finanzas personales",
    description: "Organiza tu dinero personal",
    icon: Wallet,
  },
  {
    value: "negocio",
    label: "Las finanzas de mi negocio",
    description: "Contabilidad y facturación",
    icon: Building2,
  },
  {
    value: "ambas",
    label: "Ambas",
    description: "Lo personal y lo de tu empresa",
    icon: Layers,
  },
];

const businessOptions: { label: string; description: string; icon: LucideIcon }[] = [
  {
    label: "Soy independiente",
    description: "Trabajo por mi cuenta",
    icon: User,
  },
  {
    label: "Tengo un pequeño negocio",
    description: "Pocas personas, control directo",
    icon: Store,
  },
  {
    label: "Tengo una empresa",
    description: "Equipo y volúmenes mayores",
    icon: Building2,
  },
  {
    label: "Otro",
    description: "Tengo otra situación",
    icon: MoreHorizontal,
  },
];

const personalOptions: { label: string; description: string; icon: LucideIcon }[] = [
  {
    label: "Entender a dónde se va mi dinero",
    description: "Llevar un control claro de mis gastos",
    icon: Compass,
  },
  {
    label: "Ahorrar de manera constante",
    description: "Crear el hábito sin esfuerzo",
    icon: PiggyBank,
  },
  {
    label: "Planear mi futuro",
    description: "Metas y planes a largo plazo",
    icon: CalendarClock,
  },
  {
    label: "Otro",
    description: "Tengo otro reto financiero",
    icon: TrendingUp,
  },
];

const teamOptions: { label: string; description: string; icon: LucideIcon }[] = [
  {
    label: "Solo yo",
    description: "Administro todo directamente",
    icon: User,
  },
  {
    label: "2-5",
    description: "Un equipo pequeño",
    icon: Users,
  },
  {
    label: "6-10",
    description: "Un equipo en crecimiento",
    icon: UsersRound,
  },
  {
    label: "+10",
    description: "Varias áreas involucradas",
    icon: UserPlus,
  },
];

function buildReason(
  scope: Scope,
  businessType: number | null,
  teamSize: number | null,
): string {
  if (scope === "personal") {
    return "Para organizar tu dinero personal, tu día a día y tus metas.";
  }

  const typeMap = [
    "trabajar por tu cuenta",
    "un pequeño negocio",
    "una empresa",
    "tu negocio",
  ];
  const base = `Para las finanzas de ${typeMap[businessType ?? 0]}`;

  if (teamSize === null) return `${base}.`;

  const teamMap = [
    "administración a tu cargo",
    "un equipo de 2 a 5 personas",
    "un equipo de 6 a 10 personas",
    "más de 10 personas en las finanzas",
  ];
  return `${base}, con ${teamMap[teamSize]}.`;
}

function Step({
  number,
  label,
  status,
}: {
  number: string;
  label: string;
  status: StepStatus;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
      {status === "done" ? (
        <span className="grid h-5 w-5 place-items-center rounded-full bg-primary text-black sm:h-6 sm:w-6">
          <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={3} />
        </span>
      ) : status === "active" ? (
        <span className="grid h-5 w-5 place-items-center rounded-full border-2 border-primary bg-primary/10 text-[10px] font-bold text-primary sm:h-6 sm:w-6 sm:text-[11px]">
          {number}
        </span>
      ) : (
        <span className="grid h-5 w-5 place-items-center rounded-full border border-neutral-300 text-[10px] font-semibold text-neutral-500 sm:h-6 sm:w-6 sm:text-[11px]">
          {number}
        </span>
      )}
      <span
        className={`hidden whitespace-nowrap font-medium lg:block lg:text-xs ${
          status === "upcoming" ? "text-neutral-500" : "text-neutral-900"
        }`}
      >
        {label}
      </span>
    </div>    
  );
}

function OptionCard({
  label,
  description,
  icon: Icon,
  selected,
  onSelect,
}: {
  label: string;
  description?: string;
  icon: LucideIcon;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 ${
        selected
          ? "border-primary bg-primary/10"
          : "border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50"
      }`}
    >
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors ${
          selected
            ? "bg-primary text-black"
            : "bg-neutral-100 text-neutral-500 group-hover:text-neutral-900"
        }`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="flex-1">
        <span className="block font-semibold text-neutral-900">{label}</span>
        {description && (
          <span className="mt-0.5 block text-sm text-neutral-500">{description}</span>
        )}
      </span>
      <span
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
          selected ? "border-primary bg-primary" : "border-neutral-300"
        }`}
      >
        {selected && <Check className="h-3 w-3 text-black" strokeWidth={3} />}
      </span>
    </button>
  );
}

export function Onboarding() {
  const router = useRouter();
  const [contentStep, setContentStep] = useState<0 | 1 | 2 | 3>(0);
  const [scope, setScope] = useState<Scope | null>(null);
  const [personalDetail, setPersonalDetail] = useState<number | null>(null);
  const [businessDetail, setBusinessDetail] = useState<number | null>(null);
  const [teamSize, setTeamSize] = useState<number | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [financialSpaceType, setFinancialSpaceType] = useState<FinancialSpaceType | null>(null);
  const [financialSpaceName, setFinancialSpaceName] = useState("");
  const [finalizing, setFinalizing] = useState(false);
  const [finalizeError, setFinalizeError] = useState<string | null>(null);

  const teamQuestionRef = useRef<HTMLDivElement>(null);

  const showPersonalQuestion = scope === "personal" || scope === "ambas";
  const showBusinessQuestion = scope === "negocio" || scope === "ambas";
  const showTeamQuestion = showBusinessQuestion && businessDetail !== null && businessDetail !== 0;
  
  const canFinish =
    (!showPersonalQuestion || personalDetail !== null) &&
    (!showBusinessQuestion || businessDetail !== null) &&
    (!showTeamQuestion || teamSize !== null);

  const step3Heading =
    scope === "ambas"
      ? "Sobre ti y tu negocio"
      : showBusinessQuestion
        ? "¿Qué tipo de negocio tienes?"
        : "¿Cuál es tu mayor reto financiero?";

  const step3Subtitle =
    scope === "ambas"
      ? "Cuéntanos cómo manejas tu dinero y el de tu empresa."
      : showBusinessQuestion
        ? "Esto nos ayuda a recomendarte el plan que mejor se adapte a tu negocio."
        : "Elige el reto que más se acerque a tu situación hoy.";

  useEffect(() => {
    if (showTeamQuestion && teamQuestionRef.current) {
      teamQuestionRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [showTeamQuestion]);

  const goToDetail = () => {
    setContentStep(1);
    window.scrollTo({ top: 0 });
  };

  const goBack = () => {
    setContentStep(0);
    setTeamSize(null);
    window.scrollTo({ top: 0 });
  };

  const goToPlan = () => {
    setContentStep(2);
    window.scrollTo({ top: 0 });
  };

  const goBackToQuestions = () => {
    setContentStep(1);
    window.scrollTo({ top: 0 });
  };

  const goToFinancialSpace = (plan: Plan) => {
    setSelectedPlan(plan);
    setContentStep(3);
    window.scrollTo({ top: 0 });
  };

  const goBackToPlan = () => {
    setContentStep(2);
    window.scrollTo({ top: 0 });
  };

  const recommended =
    scope !== null
      ? recommendPlan({ scope, businessType: businessDetail, teamSize })
      : null;
  const reasonSentence =
    scope !== null ? buildReason(scope, businessDetail, teamSize) : "";
  const resolvedFinancialSpaceType =
    scope === "personal"
      ? "personal"
      : scope === "negocio"
        ? "business"
        : financialSpaceType;

  const handleFinalize = async () => {
    if (finalizing) return;

    if (
      scope === null ||
      recommended === null ||
      selectedPlan === null ||
      resolvedFinancialSpaceType === null ||
      financialSpaceName.trim() === ""
    ) return;

    setFinalizeError(null);
    setFinalizing(true);

    try {
      await completeOnboarding({
        scope,
        personalDetail,
        businessDetail,
        teamSize,
        recommendedPlan: recommended,
        selectedPlan,
        financialSpaceName: financialSpaceName.trim(),
        financialSpaceType: resolvedFinancialSpaceType,
      });
    } catch (error) {
      setFinalizeError(
        error instanceof Error
          ? error.message
          : "No se pudo completar el onboarding.",
      );
      setFinalizing(false);
      return;
    }

    markSessionActive();
    router.replace("/app");
  };

  return (
    <div className="app-theme light relative min-h-screen overflow-hidden bg-linear-to-b from-white via-white to-[#f1f4f2]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-120 bg-[radial-gradient(60%_55%_at_50%_0%,rgb(70_226_77/0.13),transparent)]" />

      <header className="relative z-10 border-b border-neutral-200 bg-white/70 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.08)] backdrop-blur-sm">
        <div className="mx-auto flex w-[min(1120px,calc(100%-2rem))] items-center justify-between gap-3 py-4 sm:gap-6">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/logo.png"
              alt="Finnancer"
              width={500}
              height={500}
              priority
              className="h-8 w-auto flex"
            />
            <span className="hidden md:flex ml-2 text-md font-bold text-neutral-900">Finnancer</span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            {/* Paso 1: Sobre ti */}
            <Step
              number="1"
              label="Sobre ti"
              status={contentStep === 0 ? "active" : "done"}
            />
            <span
              className={`h-px w-1.5 shrink-0 sm:w-6 lg:w-8 ${
                contentStep >= 1 ? "bg-primary" : "bg-neutral-200"
              }`}
            />

            {/* Paso 2: Sobre tu negocio/finanzas */}
            <Step
              number="2"
              label="Negocio/Finanzas"
              status={contentStep === 1 ? "active" : contentStep >= 2 ? "done" : "upcoming"}
            />
            <span
              className={`h-px w-1.5 shrink-0 sm:w-6 lg:w-8 ${
                contentStep >= 2 ? "bg-primary" : "bg-neutral-200"
              }`}
            />

            {/* Paso 3: Casi listo */}
            <Step
              number="3"
              label="Casi listo"
              status={contentStep === 2 ? "active" : contentStep === 3 ? "done" : "upcoming"}
            />
            <span
              className={`h-px w-1.5 shrink-0 sm:w-6 lg:w-8 ${
                contentStep === 3 ? "bg-primary" : "bg-neutral-200"
              }`}
            />

            {/* Paso 4: Espacio financiero */}
            <Step
              number="4"
              label="Espacio financiero"
              status={contentStep === 3 ? "active" : "upcoming"}
            />
          </nav>

          <Link
            href="/"
            aria-label="Ir al inicio"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 sm:flex sm:h-auto sm:w-auto sm:rounded-none sm:bg-transparent sm:text-xs"
          >
            <Home className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">Ir al inicio</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-[min(560px,calc(100%-2rem))] px-0 py-10">
        <AnimatePresence mode="wait">
          {contentStep === 0 ? (
            <motion.div
              key="step-about-you"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
                  <Sparkles className="h-3 w-3" />
                  Paso 1 · Sobre ti
                </span>
                <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                  Cuéntanos un poco sobre ti
                </h1>
                <p className="mx-auto mt-3 max-w-md text-neutral-600">
                  Esto nos ayudará a adaptar Finnancer a la forma en que manejas tu dinero.
                </p>
              </div>

              <div className="mt-10">
                <p className="mb-4 font-semibold text-neutral-900">
                  ¿Qué quieres organizar con Finnancer?
                </p>
                <div className="space-y-3">
                  {scopeOptions.map((option) => (
                    <OptionCard
                      key={option.value}
                      label={option.label}
                      description={option.description}
                      icon={option.icon}
                      selected={scope === option.value}
                      onSelect={() => {
                        setScope(option.value);
                        setFinancialSpaceType(null);
                      }}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={scope === null}
                onClick={goToDetail}
                className="btn-glow mt-9 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 py-3 font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-neutral-900"
              >
                Continuar
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          ) : contentStep === 1 ? (
            <motion.div
              key="step-detail"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-neutral-900"
              >
                <ArrowLeft className="h-4 w-4" />
                Volver
              </button>

              <div className="mt-6 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
                  <Sparkles className="h-3 w-3" />
                  Paso 2 · Sobre tu negocio/finanzas
                </span>
                <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                  {step3Heading}
                </h1>
                <p className="mx-auto mt-3 max-w-md text-neutral-600">
                  {step3Subtitle}
                </p>
              </div>

              <div className="mt-10 space-y-9">
                {showPersonalQuestion && (
                  <div>
                    {scope === "ambas" && (
                      <p className="mb-4 font-semibold text-neutral-900">
                        ¿Cuál es tu mayor reto financiero?
                      </p>
                    )}
                    <div className="space-y-3">
                      {personalOptions.map((option, index) => (
                        <OptionCard
                          key={option.label}
                          label={option.label}
                          description={option.description}
                          icon={option.icon}
                          selected={personalDetail === index}
                          onSelect={() => setPersonalDetail(index)}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {showBusinessQuestion && (
                  <div>
                    {scope === "ambas" && (
                      <p className="mb-4 font-semibold text-neutral-900">
                        ¿Qué tipo de negocio tienes?
                      </p>
                    )}
                    <div className="space-y-3">
                      {businessOptions.map((option, index) => (
                        <OptionCard
                          key={option.label}
                          label={option.label}
                          description={option.description}
                          icon={option.icon}
                          selected={businessDetail === index}
                          onSelect={() => {
                            setBusinessDetail(index);
                            setTeamSize(null);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <AnimatePresence>
                {showTeamQuestion && (
                  <motion.div
                    key="team-question"
                    ref={teamQuestionRef}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-9 border-t border-neutral-200 pt-9"
                  >
                    <p className="mb-4 font-semibold text-neutral-900">
                      ¿Cuántas personas administran las finanzas/contabilidad?
                    </p>
                    <div className="space-y-3">
                      {teamOptions.map((option, index) => (
                        <OptionCard
                          key={option.label}
                          label={option.label}
                          description={option.description}
                          icon={option.icon}
                          selected={teamSize === index}
                          onSelect={() => setTeamSize(index)}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                disabled={!canFinish}
                onClick={goToPlan}
                className="btn-glow mt-9 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 py-3 font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-neutral-900"
              >
                Continuar
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          ) : contentStep === 2 && recommended ? (
            <motion.div
              key="step-plan"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={goBackToQuestions}
                className="inline-flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-neutral-900"
              >
                <ArrowLeft className="h-4 w-4" />
                Volver a las preguntas
              </button>

              <div className="mt-6 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
                  <Sparkles className="h-3 w-3" />
                  Paso 3 · Casi listo
                </span>
                <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                  Tu plan recomendado
                </h1>
                <p className="mx-auto mt-3 max-w-md text-neutral-600">
                  {reasonSentence}
                </p>
              </div>

              <div className="relative mx-auto mt-10 flex w-full min-w-0 max-w-md flex-col rounded-3xl bg-white p-6 text-black shadow-[0_40px_90px_-30px_rgb(0_0_0/0.4)] sm:p-8">
                <span className="mb-4 self-start rounded-full bg-primary px-3 py-1 text-xs font-semibold text-black">
                  Recomendado
                </span>

                <h3 className="text-lg font-semibold">{PLANS[recommended].name}</h3>
                <p className="mt-1.5 text-sm text-neutral-500">
                  {PLANS[recommended].description}
                </p>
                <p className="mt-6 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold tracking-tight">
                    {PLANS[recommended].price}
                  </span>
                  <span className="text-sm text-neutral-500">
                    {PLANS[recommended].period}
                  </span>
                </p>

                <ul className="mt-7 space-y-3.5">
                  {PLANS[recommended].features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-neutral-600"
                    >
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-black text-white">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={finalizing}
                  onClick={() => goToFinancialSpace(recommended)}
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-black px-6 py-3 font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {PLANS[recommended].cta}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="text-xs text-neutral-500 text-center mt-4">{PLANS[recommended].note}</p>
              </div>

              <div className="mt-6 text-center">
                {recommended === "profesional" ? (
                  <button
                    type="button"
                    disabled={finalizing}
                    onClick={() => goToFinancialSpace("emprendedor")}
                    className="mt-3 text-sm text-neutral-500 transition-colors hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    No gracias, continuar en el plan Emprendedor
                  </button>
                ) : recommended === "emprendedor" ? (
                  <>
                    <button
                      type="button"
                      disabled={finalizing}
                      onClick={() => goToFinancialSpace("personal")}
                      className="mt-3 block w-full text-sm text-neutral-500 transition-colors hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Prefiero empezar gratis con Personal
                    </button>
                    <button
                      type="button"
                      disabled={finalizing}
                      onClick={() => goToFinancialSpace("profesional")}
                      className="mt-3 text-sm text-neutral-500 transition-colors hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Mejor elijo Profesional
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={finalizing}
                    onClick={() => goToFinancialSpace("emprendedor")}
                    className="mt-3 text-sm text-neutral-500 transition-colors hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Prefiero Emprendedor para colaborar y automatizar
                  </button>
                )}
              </div>
            </motion.div>
          ) : contentStep === 3 && selectedPlan ? (
            <motion.div
              key="step-financial-space"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={goBackToPlan}
                className="inline-flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-neutral-900"
              >
                <ArrowLeft className="h-4 w-4" />
                Volver al plan
              </button>

              <div className="mt-6 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
                  <Sparkles className="h-3 w-3" />
                  Paso 4 · Espacio financiero
                </span>
                <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                  Crea tu primer espacio financiero
                </h1>
                <p className="mx-auto mt-3 max-w-md text-neutral-600">
                  Aquí vivirán tus cuentas, movimientos, facturas y la información que compartas con tu equipo.
                </p>
              </div>

              <form
                className="mx-auto mt-10 w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_30px_80px_-35px_rgb(0_0_0/0.28)] sm:p-8"
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleFinalize();
                }}
              >
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary">
                    <Building2 className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="font-semibold text-neutral-900">
                      Plan {PLANS[selectedPlan].name}
                    </p>
                    <p className="mt-1 text-sm leading-5 text-neutral-500">
                      {selectedPlan === "personal"
                        ? "Personal incluye 1 espacio financiero. Crearás el tuyo ahora; si más adelante necesitas varios, puedes cambiar de plan."
                        : selectedPlan === "emprendedor"
                          ? "Emprendedor permite varios espacios financieros. Crearás el primero ahora y podrás agregar más desde la app."
                          : "Profesional ofrece mayor capacidad de espacios financieros. Crearás el primero ahora y podrás agregar más desde la app."}
                    </p>
                  </div>
                </div>

                {scope === "ambas" && (
                  <fieldset className="mt-8">
                    <legend className="text-sm font-semibold text-neutral-900">
                      ¿Con cuál quieres empezar?
                    </legend>
                    <p className="mt-1 text-xs leading-5 text-neutral-500">
                      Después podrás crear tus demás espacios para mantener separadas tus finanzas.
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {([
                        {
                          value: "personal" as const,
                          label: "Finanzas personales",
                          icon: Wallet,
                        },
                        {
                          value: "business" as const,
                          label: "Mi negocio",
                          icon: Building2,
                        },
                      ]).map((option) => {
                        const Icon = option.icon;
                        const selected = financialSpaceType === option.value;

                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => {
                              setFinancialSpaceType(option.value);
                              setFinalizeError(null);
                            }}
                            className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                              selected
                                ? "border-primary bg-primary/10"
                                : "border-neutral-200 bg-neutral-50 hover:border-neutral-300"
                            }`}
                          >
                            <span
                              className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                                selected
                                  ? "bg-primary text-black"
                                  : "bg-white text-neutral-500"
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="text-sm font-medium text-neutral-900">
                              {option.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                <div className="mt-8">
                  <label
                    htmlFor="financial-space-name"
                    className="text-sm font-semibold text-neutral-900"
                  >
                    Nombre del espacio financiero
                  </label>
                  <div className="relative mt-2">
                    <Building2 className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
                    <input
                      id="financial-space-name"
                      name="financialSpaceName"
                      type="text"
                      value={financialSpaceName}
                      onChange={(event) => {
                        setFinancialSpaceName(event.target.value);
                        setFinalizeError(null);
                      }}
                      maxLength={80}
                      aria-invalid={finalizeError !== null}
                      aria-describedby={finalizeError ? "onboarding-finalize-error" : undefined}
                      placeholder={
                        resolvedFinancialSpaceType === "personal"
                          ? "Ej. Mis finanzas personales"
                          : "Ej. Mi empresa"
                      }
                      autoComplete="organization"
                      autoFocus={scope !== "ambas"}
                      className="h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-12 pr-4 text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    />
                  </div>
                  <p className="mt-2 text-xs leading-5 text-neutral-500">
                    Podrás cambiar este nombre más adelante.
                  </p>
                </div>

                {finalizeError && (
                  <p
                    id="onboarding-finalize-error"
                    role="alert"
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {finalizeError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={
                    finalizing ||
                    resolvedFinancialSpaceType === null ||
                    financialSpaceName.trim() === ""
                  }
                  className="btn-glow mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 py-3 font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-neutral-900"
                >
                  {finalizing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Finalizando...
                    </>
                  ) : (
                    <>
                      Crear espacio y entrar
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>
    </div>
  );
}
