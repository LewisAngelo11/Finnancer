"use client";

import { useLayoutEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import Link from "next/link";
import { HeroDashboard } from "./hero-dashboard";
import { HeroLeaves } from "./hero-leaves";
import { HeroNav } from "./navbar";
import { modalOriginFromElement, type ModalOrigin } from "./auth-modal-shell";
import { primaryCta, secondaryCta } from "./cta-styles";

export function Hero({
  onLogin,
  hasSession,
}: {
  onLogin: (origin: ModalOrigin) => void;
  hasSession: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(".hero-line-inner", { yPercent: 115, duration: 1.15, stagger: 0.17 }, 0.08)
        .from(".hero-fade", { y: 22, opacity: 0, duration: 0.65, stagger: 0.09 }, 0.38)
        .from(
          panelRef.current,
          { x: 72, opacity: 0, rotateY: -9, scale: 0.965, transformPerspective: 1200, duration: 1 },
          0.5,
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative flex min-h-svh flex-col overflow-hidden bg-[#0a0a0a] pb-20">
      <img
        src="/hero-landscape.jpg"
        alt=""
        className="pointer-events-none absolute inset-x-0 top-0 h-svh w-full object-cover object-[30%_center] mask-[linear-gradient(to_bottom,black_65%,transparent)] md:inset-y-0 md:h-full md:object-center md:mask-image:none"
      />
      {/* Móvil: la foto solo cubre la primera pantalla (sin zoom excesivo). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_50%_40%,rgb(0_0_0/0.76)_0%,rgb(0_0_0/0.9)_52%,black_100%)]"
      />
      <HeroLeaves />
      <HeroNav hasSession={hasSession} onLogin={onLogin} />
      <div className="relative z-10 mx-auto grid w-[min(1120px,calc(100%-4rem))] flex-1 content-center items-center gap-10 py-12 lg:grid-cols-[minmax(0,22rem)_minmax(0,42rem)] lg:justify-center lg:gap-14">
        <div>
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl">
            <span className="mb-[-0.12em] block overflow-hidden pb-[0.12em]">
              <span className="hero-line-inner block">Tus finanzas,</span>
            </span>
            <span className="mb-[-0.12em] block overflow-hidden pb-[0.12em] text-neutral-500">
              <span className="hero-line-inner block">en un solo lugar.</span>
            </span>
          </h1>

          <p className="hero-fade mt-5 max-w-sm text-sm leading-relaxed text-neutral-400 sm:text-base">
            Organiza tus ingresos, gastos y cuentas, y lleva la contabilidad de tu
            negocio con una experiencia clara y fácil de entender.
          </p>

          <div className="hero-fade mt-7 flex flex-col gap-3 sm:flex-row">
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
                    onLogin(modalOriginFromElement(event.currentTarget))
                  }
                  className={secondaryCta}
                >
                  Iniciar sesión
                </button>
              </>
            )}
          </div>

          {!hasSession && (
            <p className="hero-fade mt-6 font-mono text-xs text-neutral-600">
              Plan Emprendedor gratuito · 14 días de prueba en Profesional
            </p>
          )}
        </div>

        <div ref={panelRef} className="min-w-0">
          <HeroDashboard />
        </div>
      </div>
    </section>
  );
}
