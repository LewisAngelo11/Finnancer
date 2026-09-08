import {
  ArrowDownRight,
  ArrowUpRight,
  FilePlus2,
  Sparkles,
  Wallet,
  CircleDollarSign,
} from "lucide-react";
import type { User } from "@/lib/user";

const kpis = [
  { label: "Ingresos", value: "€28.4k", delta: "+12.4%", icon: ArrowUpRight, positive: true },
  { label: "Gastos", value: "€12.9k", delta: "+3.1%", icon: ArrowDownRight, positive: false },
  { label: "Utilidad", value: "€15.5k", delta: "+21.7%", icon: Wallet, positive: true },
  { label: "Por cobrar", value: "€6.2k", delta: "-4.0%", icon: CircleDollarSign, positive: false },
];

const bars = [
  { h: "38%", v: "Ene" },
  { h: "52%", v: "Feb" },
  { h: "44%", v: "Mar" },
  { h: "66%", v: "Abr" },
  { h: "58%", v: "May" },
  { h: "82%", v: "Jun" },
  { h: "90%", v: "Jul" },
  { h: "74%", v: "Ago" },
  { h: "96%", v: "Sep", highlight: true },
];

const movements = [
  { concept: "Venta mensualidad SaaS", amount: "+5.400", positive: true },
  { concept: "Nómina equipo", amount: "-2.100", positive: false },
  { concept: "Marketing digital", amount: "-850", positive: false },
  { concept: "Pago proveedor logística", amount: "-1.240", positive: false },
];

export function Overview({ user }: { user: User | null }) {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">
            Hola, {user?.name.split(" ")[0] ?? "Usuario"}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Resumen financiero
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary ring-1 ring-primary/25 sm:flex">
            <Sparkles className="h-3 w-3" />
            Cierre fiscal 2025 · 76% completo
          </span>
          <button
            type="button"
            className="btn-glow inline-flex items-center gap-2 rounded-full bg-button px-4 py-2 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
          >
            <FilePlus2 className="h-4 w-4" />
            Nueva factura
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-border bg-overlay-soft p-5"
          >
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <kpi.icon className="h-4 w-4 text-primary" />
              {kpi.label}
            </p>
            <p className="mt-2 font-display text-2xl font-bold tracking-tight">
              {kpi.value}
            </p>
            <p
              className={`mt-1 text-xs font-medium ${
                kpi.positive ? "text-primary" : "text-subtle"
              }`}
            >
              {kpi.delta} vs mes anterior
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <div className="rounded-2xl border border-border bg-overlay-soft p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold">Flujo de caja mensual</p>
            <span className="rounded-full bg-overlay-strong px-2.5 py-1 text-xs font-medium text-muted-foreground">
              2025
            </span>
          </div>
          <div className="flex h-40 gap-2">
            {bars.map((bar) => (
              <div key={bar.v} className="flex flex-1 flex-col items-center justify-end gap-2">
                <div
                  className={`w-full origin-bottom rounded-lg ${
                    bar.highlight
                      ? "bg-linear-to-t from-primary/30 to-primary"
                      : "bg-overlay-strong"
                  }`}
                  style={{ height: bar.h, animation: "grow-bar 0.9s ease-out both" }}
                />
                <span className="text-xs text-subtle">{bar.v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col rounded-2xl border border-border bg-overlay-soft p-6">
          <p className="mb-4 text-sm font-semibold">Distribución</p>
          <div className="donut mx-auto my-2 grid h-32 w-32 shrink-0 place-items-center rounded-full p-2">
            <div className="grid h-full w-full place-items-center rounded-full bg-background text-center">
              <div>
                <p className="text-xs text-subtle">Recuperado</p>
                <p className="font-display text-xl font-bold">94.2%</p>
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              Pagado
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-overlay-strong" />
              Pendiente
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-overlay-soft p-6">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold">Movimientos recientes</p>
          <span className="text-xs font-medium text-foreground">Ver todo</span>
        </div>
        <div className="divide-y divide-overlay">
          {movements.map((tx) => (
            <div
              key={tx.concept}
              className="flex items-center justify-between py-3 text-sm"
            >
              <span className="text-muted-foreground">{tx.concept}</span>
              <span
                className={`font-semibold ${
                  tx.positive ? "text-primary" : "text-subtle"
                }`}
              >
                {tx.amount} €
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}