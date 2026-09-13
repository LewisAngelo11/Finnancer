import { ChartNoAxesCombined, ClipboardList, UserRound } from "lucide-react";

const steps = [
  {
    icon: UserRound,
    step: "Paso 1",
    title: "Cuéntanos sobre ti",
    description:
      "Crea tu cuenta y elige qué quieres organizar: tus finanzas personales, las de tu negocio o ambas.",
  },
  {
    icon: ClipboardList,
    step: "Paso 2",
    title: "Organiza tu información",
    description:
      "Comienza a registrar tus cuentas, ingresos y gastos para reunir tu información financiera en un solo lugar.",
  },
  {
    icon: ChartNoAxesCombined,
    step: "Paso 3",
    title: "Da seguimiento a tu dinero",
    description:
      "Consulta tus movimientos, revisa tus cuentas y utiliza las herramientas que necesitas para entender tus finanzas.",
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
            Una experiencia que parte de lo que necesitas organizar,
            con preguntas sencillas para ayudarte a comenzar.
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