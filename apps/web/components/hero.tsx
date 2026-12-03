"use client";

import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { HeroDashboard } from "./hero-dashboard";
import { HeroLeaves } from "./hero-leaves";
import { HeroNav } from "./navbar";
import { type ModalOrigin } from "./auth-modal-shell";

const ease = [0.22, 1, 0.36, 1] as const;

const primaryCta =
  "group inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-neutral-200 sm:w-auto";
const secondaryCta =
  "inline-flex h-10 w-full items-center justify-center rounded-lg border border-white/15 px-5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/5 sm:w-auto";

export function Hero({
  onLogin,
  hasSession,
}: {
  onLogin: (origin: ModalOrigin) => void;
  hasSession: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative flex min-h-svh flex-col overflow-hidden bg-[#0a0a0a] pb-20">
      <img
        src="/hero-landscape.jpg"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_50%_40%,rgb(0_0_0/0.76)_0%,rgb(0_0_0/0.9)_52%,black_100%)]"
      />
      <HeroLeaves />
      <HeroNav hasSession={hasSession} />
      <div className="relative z-10 mx-auto grid w-[min(1120px,calc(100%-4rem))] flex-1 content-center items-center gap-10 py-12 lg:grid-cols-[minmax(0,22rem)_minmax(0,42rem)] lg:justify-center lg:gap-14">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, x: -64 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.85, delay: 0.08, ease }}
        >
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl">
            Tus finanzas,
            <span className="block text-neutral-500">en un solo lugar.</span>
          </h1>

          <p className="mt-5 max-w-sm text-sm leading-relaxed text-neutral-400 sm:text-base">
            Organiza tus ingresos, gastos y cuentas, y lleva la contabilidad de tu
            negocio con una experiencia clara y fácil de entender.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {hasSession ? (
              <Link href="/app" className={primaryCta}>
                Ir al panel
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <>
                <a href="#precios" className={primaryCta}>
                  Comenzar gratis
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </a>
                <button
                  type="button"
                  onClick={(event) =>
                    onLogin(event.currentTarget.getBoundingClientRect())
                  }
                  className={secondaryCta}
                >
                  Iniciar sesión
                </button>
              </>
            )}
          </div>

          {!hasSession && (
            <p className="mt-6 font-mono text-xs text-neutral-600">
              Plan Emprendedor gratuito · 14 días de prueba en Profesional
            </p>
          )}
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, x: "22%" }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.05, delay: 0.8, ease }}
          className="min-w-0"
        >
          <HeroDashboard />
        </motion.div>
      </div>
    </section>
  );
}
