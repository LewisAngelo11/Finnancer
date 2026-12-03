"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { PlanRail } from "./plan-rail";
import { modalOriginFromElement, type ModalOrigin } from "./auth-modal-shell";

const plans = [
  {
    name: "Emprendedor",
    price: "$0",
    period: "/mes",
    description: "Para organizar tus finanzas o empezar con tu negocio.",
    cta: "Empezar gratis",
    highlighted: false,
    features: [
      "Hasta 20 facturas mensuales",
      "Conciliación manual y asistida",
      // "Reporte de flujo de caja",
      "2 Espacios Financieros",
      "Hasta 5 invitados en total",
      "Soporte por email",
    ],
  },
  {
    name: "Profesional",
    price: "$699",
    period: "/mes",
    description: "Para negocios que necesitan más herramientas y automatización.",
    cta: "Prueba 14 días gratis",
    highlighted: true,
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
  {
    name: "Empresa",
    price: "A medida",
    period: "",
    description: "Para equipos financieros con necesidades complejas.",
    cta: "Hablar con ventas",
    highlighted: false,
    features: [
      "Todo lo de Profesional",
      "Usuarios y permisos ilimitados",
      "API y integraciones a medida",
      "Cierres multicuenta y multientidad",
      "Gestor de cuenta dedicado",
      "Consulta las condiciones de disponibilidad",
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
            Planes simples, sin sorpresas
          </h2>
          <p className="mt-5 text-lg text-neutral-400">
            Elige el plan que se adapte a tus necesidades. Puedes comenzar con
            Emprendedor o probar Profesional durante 14 días.
          </p>
        </div>

        <div className="mt-16">
          <PlanRail>
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex w-full min-w-0 max-w-sm shrink-0 snap-center flex-col rounded-3xl p-8 lg:max-w-none lg:shrink ${
                  plan.highlighted
                    ? "bg-white text-black shadow-[0_40px_90px_-30px_rgb(0_0_0/0.5)] lg:-my-5 lg:py-12"
                    : "border border-white/10 bg-white/3 text-white"
                }`}
              >
              {plan.highlighted && (
                <span className="absolute right-6 top-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-black">
                  Profesional
                </span>
              )}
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
                <span
                  className={`text-sm ${
                    plan.highlighted ? "text-neutral-500" : "text-neutral-400"
                  }`}
                >
                  {plan.period}
                </span>
              </p>

                <ul className="mt-7 space-y-3.5">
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

                {plan.cta === "Hablar con ventas" ? (
                  <a
                    href="#"
                    className={`mt-8 flex w-full items-center justify-center rounded-full px-6 py-3 font-semibold transition-colors ${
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
                    className={`mt-8 flex w-full items-center justify-center rounded-full px-6 py-3 font-semibold transition-colors ${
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
                    className={`mt-8 flex w-full cursor-pointer items-center justify-center rounded-full px-6 py-3 font-semibold transition-colors ${
                      plan.highlighted
                        ? "bg-black text-white hover:bg-neutral-800"
                        : "border border-white/15 text-white hover:bg-white/5"
                    }`}
                  >
                    {plan.cta}
                  </button>
                )}
              </div>
            ))}
          </PlanRail>
        </div>

        <p className="mt-12 text-center text-sm text-neutral-500">
          ¿Tienes dudas sobre el alcance de los planes?{" "}
          <a href="#" className="font-medium text-white underline underline-offset-4 hover:text-primary">
            Escríbenos
          </a>{" "}
          para conocer los detalles.
        </p>
      </div>
    </section>
  );
}
