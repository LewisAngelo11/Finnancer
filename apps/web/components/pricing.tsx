"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { PlanRail } from "./plan-rail";
import { modalOriginFromElement, type ModalOrigin } from "./auth-modal-shell";
import {
  PlanEmprendedorIcon,
  PlanPersonalIcon,
  PlanProfesionalIcon,
} from "./plan-icons";

const plans = [
  {
    icon: PlanPersonalIcon,
    name: "Personal",
    price: "$0",
    period: "/mes",
    description: "Para administrar tus finanzas o las de tu negocio de forma individual.",
    cta: "Comenzar gratis",
    highlighted: false,
    features: [
      "1 espacio financiero",
      "Cuentas y transacciones",
      "Transacciones frecuentes",
      "Programaciones asistidas",
      "Facturas y compromisos financieros",
      "Conciliación bancaria básica",
      "Dashboard y reportes básicos"
    ],
  },
  {
    icon: PlanEmprendedorIcon,
    name: "Emprendedor",
    price: "$199",
    period: "/mes",
    description: "Para pequeños negocios que buscan colaborar y automatizar sus finanzas.",
    cta: "Elegir Emprendedor",
    highlighted: true,
    features: [
      "Todo lo incluido en Personal",
      "Múltiples espacios financieros",
      "Colaboración con tu equipo",
      "Programaciones automáticas",
      "Conciliación asistida avanzada",
      "Reglas de conciliación personalizadas",
      "Reportes financieros ampliados"
    ],
  },
  {
    icon: PlanProfesionalIcon,
    name: "Profesional",
    price: "$499",
    period: "/mes",
    description: "Para empresas que necesitan mayor control, automatización y análisis financiero.",
    cta: "Elegir Profesional",
    highlighted: false,
    features: [
      "Todo lo incluido en Emprendedor",
      "Mayor capacidad de espacios y colaboradores",
      "Conciliación bancaria automática",
      "Reglas avanzadas de conciliación",
      "Dashboard y reportes avanzados",
      "Contabilidad formal",
      "Herramientas de análisis financiero"
    ],
  },
];

export function Pricing({
  onSignup,
  hasSession,
}: {
  onSignup: (origin: ModalOrigin) => void;
  hasSession: boolean;
}) {
  return (
    <section id="precios" className="scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto w-[min(1120px,calc(100%-2rem))]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-white">
            Precios
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Un plan para cada etapa de tu crecimiento
          </h2>
          <p className="mt-5 text-lg text-neutral-400">
            Desde tus finanzas personales hasta las operaciones de tu empresa. Comienza gratis y crece con Finnancer a tu ritmo.
          </p>
        </div>

        <div className="mt-16">
          <PlanRail>
            {plans.map((plan) => {
              const Icon = plan.icon;

              return (
                <div
                  key={plan.name}
                  className={`relative flex h-full w-full min-w-0 max-w-sm shrink-0 snap-center flex-col rounded-3xl p-8 lg:max-w-none lg:shrink ${
                    plan.highlighted
                      ? "bg-white text-black shadow-[0_40px_90px_-30px_rgb(0_0_0/0.5)]"
                      : plan.name === "Profesional"
                        ? "border border-primary/45 bg-white/3 text-white shadow-[0_0_18px_-6px_color-mix(in_oklab,var(--primary)_55%,transparent),inset_0_0_24px_-12px_color-mix(in_oklab,var(--primary)_25%,transparent)]"
                        : "border border-white/10 bg-white/3 text-white"
                  }`}
                >
                  {plan.highlighted && (
                    <span className="absolute right-6 top-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-black">
                      Recomendado
                    </span>
                  )}
                  <div className="mb-2">
                    <Icon size={48} strokeWidth={1.2} className="text-primary"/>
                  </div>
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <p
                    className={`mt-1.5 text-sm ${
                      plan.highlighted ? "text-neutral-500" : "text-neutral-400"
                    }`}
                  >
                    {plan.description}
                  </p>
                  <p className="mt-6 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold tracking-tight">
                      {plan.price}
                    </span>
                    MXN
                    <span
                      className={`text-sm ${
                        plan.highlighted ? "text-neutral-500" : "text-neutral-400"
                      }`}
                    >
                      {plan.period}
                    </span>
                  </p>

                  <hr className={`my-3 border-t rounded-full ${plan.highlighted ? "border-black" : "border-gray-200/80"}`}/>

                  <ul className="mt-1 space-y-3.5">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className={`flex items-start gap-3 text-sm ${
                          plan.highlighted ? "text-neutral-600" : "text-neutral-400"
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                            plan.highlighted
                              ? "bg-black text-white"
                              : "bg-white/10 text-white"
                          }`}
                        >
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    {plan.cta === "Hablar con ventas" ? (
                      <a
                        href="#"
                        className={`flex w-full items-center justify-center rounded-full px-6 py-3 font-semibold transition-colors ${
                          plan.highlighted
                            ? "bg-black text-white hover:bg-neutral-800"
                            : "border border-white/15 text-white hover:bg-white/5"
                        }`}
                      >
                        {plan.cta}
                      </a>
                    ) : hasSession ? (
                      <Link
                        href="/app"
                        className={`flex w-full items-center justify-center rounded-full px-6 py-3 font-semibold transition-colors ${
                          plan.highlighted
                            ? "bg-black text-white hover:bg-neutral-800"
                            : "border border-white/15 text-white hover:bg-white/5"
                        }`}
                      >
                        Ir al panel
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={(event) => onSignup(modalOriginFromElement(event.currentTarget))}
                        className={`flex w-full cursor-pointer items-center justify-center rounded-full px-6 py-3 font-semibold transition-colors ${
                          plan.highlighted
                            ? "bg-black text-white hover:bg-neutral-800"
                            : "border border-white/15 text-white hover:bg-white/5"
                        }`}
                      >
                        {plan.cta}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </PlanRail>
        </div>

        <p className="mt-12 text-center text-sm text-neutral-500">
          ¿Quieres conocer en detalle lo que incluye cada plan?{" "}
          <a
            href="/docs/planes"
            className="font-medium text-white underline underline-offset-4 hover:text-primary"
          >
            Consulta nuestra documentación oficial
          </a>
          .
        </p>
      </div>
    </section>
  );
}
