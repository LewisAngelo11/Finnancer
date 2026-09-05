import { CalendarClock, Plug2, Rocket } from "lucide-react";

const steps = [
  {
    icon: Rocket,
    step: "Paso 1",
    title: "Conecta tu negocio",
    description:
      "Crea tu cuenta y vincula tus cuentas bancarias, tarjetas y plataformas de cobro en menos de 10 minutos.",
  },
  {
    icon: Plug2,
    step: "Paso 2",
    title: "Deja que todo fluya",
    description:
      "Finnancer clasifica tus gastos, concilia movimientos y genera facturación de forma automática.",
  },
  {
    icon: CalendarClock,
    step: "Paso 3",
    title: "Cierra con confianza",
    description:
      "Revisa reportes en tiempo real y envía tus declaraciones con un clic. Cero sorpresas en la auditoría.",
  },
];

export function HowItWorks() {
  return (
    <section id="producto" className="light-section scroll-mt-24 bg-white py-24 sm:py-32">
      <div className="mx-auto w-[min(1120px,calc(100%-2rem))]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full bg-black px-4 py-1.5 text-sm font-medium text-white">
            Cómo funciona
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            En marcha en 3 pasos
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Sin implementaciones eternas ni consultoría. Tu equipo contable
            empieza a ahorrar horas desde el primer día.
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="group relative rounded-2xl border border-black/10 bg-white p-8 transition-all hover:-translate-y-1 hover:border-black/30 hover:shadow-[0_24px_60px_-30px_rgb(0_0_0_/_0.2)]"
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-black text-white transition-transform group-hover:scale-110">
                  <step.icon className="h-6 w-6" strokeWidth={2} />
                </span>
                <span className="font-display text-5xl font-bold text-black/[0.06] transition-colors group-hover:text-black/15 sm:text-6xl">
                  0{index + 1}
                </span>
              </div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">
                {step.step}
              </p>
              <h3 className="text-xl font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}