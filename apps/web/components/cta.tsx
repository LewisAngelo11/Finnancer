import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function CTA({ hasSession }: { hasSession: boolean }) {
  return (
    <section className="relative px-4 py-24 sm:py-32">
      <div className="mx-auto w-[min(1120px,calc(100%-2rem))]">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-white px-8 py-20 text-center text-black">
          <div className="bg-grid-light pointer-events-none absolute inset-0" />
          <div className="relative">
            <span className="mx-auto mb-6 block w-fit rounded-full bg-black px-4 py-1.5 text-sm font-medium text-white">
              Empieza hoy mismo
            </span>
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Deja de pelear con tu contabilidad.{" "}
              <span className="relative inline-block whitespace-nowrap">
                Piloto automático
                <span className="absolute inset-x-0 -bottom-1 h-1 rounded-full bg-primary" />
              </span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-neutral-500">
              Únete a más de 2.400 equipos financieros que cerraron su año fiscal
              con Finnancer. Gratis para siempre, sin tarjeta de crédito.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {hasSession ? (
                <Link
                  href="/app"
                  className="btn-glow group inline-flex w-full items-center justify-center gap-2 rounded-full bg-black px-8 py-4 font-semibold text-white sm:w-auto"
                >
                  Ir al Dashboard
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <a
                  href="#precios"
                  className="btn-glow group inline-flex w-full items-center justify-center gap-2 rounded-full bg-black px-8 py-4 font-semibold text-white sm:w-auto"
                >
                  Crear cuenta gratis
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              )}
              <a
                href="#"
                className="inline-flex w-full items-center justify-center rounded-full border border-neutral-300 px-8 py-4 font-medium text-black transition-colors hover:bg-neutral-100 sm:w-auto"
              >
                Agendar una demo
              </a>
            </div>
            <p className="mt-6 text-xs text-neutral-400">
              14 días de prueba en el plan Profesional · Configuración en 10 min
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}