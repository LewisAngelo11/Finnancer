import {
  BarChart3,
  ArrowLeftRight,
  BookOpen,
  FileCheck2,
  Receipt,
  Wallet,
  type LucideIcon,
} from "lucide-react";

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const features: Feature[] = [
  {
    icon: Receipt,
    title: "Facturación",
    description:
      "Organiza las facturas de tu negocio y consulta la información de tus documentos de facturación.",
  },
  {
    icon: ArrowLeftRight,
    title: "Ingresos y gastos",
    description:
      "Registra tus ingresos y gastos, consulta tus movimientos y entiende de dónde viene y a dónde va tu dinero.",
  },
  {
    icon: BarChart3,
    title: "Información financiera y fiscal",
    description:
      "Consulta tus reportes y organiza la información fiscal de tu negocio para dar seguimiento a tus impuestos.",
  },
  {
    icon: FileCheck2,
    title: "Conciliación bancaria",
    description:
      "Compara tus movimientos bancarios con tus registros. Conciliación manual y asistida en Emprendedor; también automática en Profesional.",
  },
  {
    icon: Wallet,
    title: "Cuentas financieras",
    description:
      "Organiza tus cuentas bancarias, efectivo y otras cuentas financieras para dar seguimiento a tu dinero.",
  },
  {
    icon: BookOpen,
    title: "Contabilidad",
    description:
      "Accede a asientos contables, libros y plan de cuentas cuando necesites trabajar con más detalle.",
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="light-section scroll-mt-24 border-t border-black/5 bg-white py-24 sm:py-32"
    >
      <div className="relative mx-auto w-[min(1120px,calc(100%-2rem))]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full bg-black px-4 py-1.5 text-sm font-medium text-white">
            Funcionalidades
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Herramientas para entender tus finanzas
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Empieza por organizar tu dinero y accede a herramientas contables
            más detalladas cuando las necesites.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className={`group relative rounded-2xl border border-black/10 bg-white p-7 transition-all hover:-translate-y-1 hover:border-black/30 hover:shadow-[0_24px_60px_-30px_rgb(0_0_0_/_0.25)] ${
                index % 3 === 1 ? "md:translate-y-6" : ""
              }`}
            >
              <span className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-black text-white">
                <feature.icon className="h-5 w-5" strokeWidth={2} />
              </span>
              <h3 className="text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}