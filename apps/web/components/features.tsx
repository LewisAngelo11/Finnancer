import {
  BarChart3,
  FileText,
  Landmark,
  Receipt,
  ShieldCheck,
  Zap,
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
    title: "Facturación inteligente",
    description:
      "Crea y envía facturas en segundos con numeración automática, vencimientos e integración con pasarelas de pago.",
  },
  {
    icon: BarChart3,
    title: "Reportes en tiempo real",
    description:
      "Estado de resultados, balance general y flujo de caja actualizados al instante. Olvídate de hojas de cálculo a medio hacer.",
  },
  {
    icon: Landmark,
    title: "Gestión de impuestos",
    description:
      "IVA, retenciones y declaraciones calculadas automáticamente según la normativa vigente de tu país.",
  },
  {
    icon: FileText,
    title: "Conciliación bancaria",
    description:
      "Conecta tus cuentas y deja que Finnancer cruce cada movimiento con tus registros de forma automática.",
  },
  {
    icon: ShieldCheck,
    title: "Control de accesos",
    description:
      "Roles y permisos granulares para que cada persona vea solo lo que necesita, con trazabilidad total.",
  },
  {
    icon: Zap,
    title: "Automatizaciones",
    description:
      "Reglas para clasificar gastos, recordatorios de cobro y cierres contables sin intervención manual.",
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
            Todo tu sistema contable, en un solo lugar
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Herramientas de nivel profesional que se sienten como una
            aplicación moderna, no como un software de los años 90.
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