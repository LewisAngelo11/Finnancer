import type { LucideIcon } from "lucide-react";

type ComingSoonProps = {
  title: string;
  icon: LucideIcon;
  description?: string;
};

const DEFAULT_DESCRIPTION =
  "Este módulo estará disponible en versiones futuras para ayudarte a manejar tus finanzas y contabilidad.";

export function ComingSoon({
  title,
  icon: Icon,
  description = DEFAULT_DESCRIPTION,
}: ComingSoonProps) {
  return (
    <section className="flex min-h-[min(28rem,calc(100dvh-12rem))] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl border border-border bg-overlay-soft text-primary">
        <Icon className="h-6 w-6" aria-hidden />
      </div>

      <p className="text-xs font-medium uppercase tracking-[0.2em] text-faint">
        Próximamente
      </p>

      <h1 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>

      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        {description}
      </p>
    </section>
  );
}
