import type { LucideIcon } from "lucide-react";

type KpiCardProps = {
  label: string;
  amount: number;
  currency: string;
  note: string;
  noteValue?: number;
  icon: LucideIcon;
  iconClassName?: string;
};

function formatKpiAmount(amount: number, currency: string) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function KpiCard({
  label,
  amount,
  currency,
  note,
  noteValue,
  icon: Icon,
  iconClassName = "text-primary",
}: KpiCardProps) {
  return (
    <article className="h-full flex flex-col justify-between rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className={`h-4 w-4 ${iconClassName}`} />
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-bold tracking-tight">
        {formatKpiAmount(amount, currency)}
      </p>
      <hr className="mt-2 border-0 h-px bg-border"/>
      <div className="mt-1 flex items-center justify-between text-xs">
        <p className="text-subtle">{note}</p>
        <p className="font-semibold">{formatKpiAmount(noteValue ?? 0, currency)}</p>
      </div>
    </article>
  );
}
