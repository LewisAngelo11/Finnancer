"use client";

import { ArrowRight, LogIn, Sparkles, TrendingUp } from "lucide-react";
import Link from "next/link";
import { DashboardMockup } from "./dashboard-mockup";
import { type ModalOrigin } from "./auth-modal-shell";

export function Hero({
  onLogin,
  hasSession,
}: {
  onLogin: (origin: ModalOrigin) => void;
  hasSession: boolean;
}) {
  return (
    <section className="relative overflow-hidden pt-32 sm:pt-40">
      <div className="bg-grid-dark pointer-events-none absolute inset-0 mask-[radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />

      <div className="relative mx-auto w-[min(1120px,calc(100%-2rem))]">
        <div className="flex flex-col items-center text-center">
          <span className="animate-fade-up mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-white">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            Nuevo · Cierre fiscal 2025 automatizado
          </span>
          <h1 className="animate-fade-up delay-100 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Tu contabilidad al día,{" "}
            <span className="text-gradient">sin fricción</span>.
          </h1>
          <p className="animate-fade-up delay-200 mt-6 max-w-xl text-lg text-neutral-400">
            Finnancer centraliza facturación, gastos, impuestos y reportes en una
            sola plataforma pensada para equipos financieros modernos.
          </p>
          <div className="animate-fade-up delay-300 mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            {hasSession ? (
              <Link
                href="/app"
                className="btn-glow group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-black sm:w-auto"
              >
                Ir al Dashboard
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <>
                <a
                  href="#precios"
                  className="btn-glow group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-black sm:w-auto"
                >
                  Comenzar gratis
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </a>
                <button
                  type="button"
                  onClick={(event) => onLogin(event.currentTarget.getBoundingClientRect())}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-3.5 font-medium text-white transition-colors hover:bg-white/10 sm:w-auto"
                >
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-white/10 transition-transform group-hover:scale-110">
                    <LogIn className="h-3 w-3" />
                  </span>
                  Iniciar sesión
                </button>
              </>
            )}
          </div>
        </div>

        <div className="relative mx-auto mt-14 max-w-4xl sm:mt-20">
          <div className="pointer-events-none absolute -inset-x-8 -top-8 h-40 bg-linear-to-b from-black to-transparent" />
          <div className="animate-fade-up delay-500 relative">
            <DashboardMockup />
          </div>

          <div className="animate-float-slow glass-card absolute -left-4 bottom-16 hidden items-center gap-3 rounded-2xl px-4 py-3 shadow-xl md:flex lg:-left-16">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-white">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">+21.7% margen</p>
              <p className="text-xs text-muted-foreground">este trimestre</p>
            </div>
          </div>

          <div className="animate-float-slow glass-card absolute -right-4 -top-10 hidden items-center gap-3 rounded-2xl px-4 py-3 shadow-xl md:flex lg:-right-16">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">IVAs conciliados</p>
              <p className="text-xs text-muted-foreground">reporte listo · hace 2 min</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}