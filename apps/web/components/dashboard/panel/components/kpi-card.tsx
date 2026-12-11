import type { LucideIcon } from "lucide-react";

type KpiCardProps = {
  label: string;
  amount: number;
  currency: string;
  note: string;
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
  icon: Icon,
  iconClassName = "text-primary",
}: KpiCardProps) {
  return (
    <article className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className={`h-4 w-4 ${iconClassName}`} />
        {label}
      </p>
      <p className="mt-2 font-display text-2xl font-bold tracking-tight">
        {formatKpiAmount(amount, currency)}
      </p>
      <p className="mt-1 text-xs text-subtle">{note}</p>
    </article>
  );
}
