import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  CalendarClock,
  ChevronDown,
  LayoutDashboard,
  Receipt,
  Search,
  Settings,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import type { ComponentType } from "react";
import { cashFlow, kpis, navItems } from "./data";

type Icon = ComponentType<{ className?: string }>;

const navIcons: Record<string, Icon> = {
  Panel: LayoutDashboard,
  Transacciones: ArrowLeftRight,
  Compromisos: CalendarClock,
  Facturación: Receipt,
  Cuentas: Wallet,
  Contactos: Users,
  Contabilidad: BookOpen,
  Reportes: BarChart3,
};

const kpiIcons: Record<string, Icon> = {
  Ingresos: ArrowUpRight,
  Gastos: ArrowDownRight,
};

function Sidebar() {
  return (
    <aside className="hidden w-44 shrink-0 flex-col border-r border-border bg-surface-2 sm:flex">
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <Image
          src="/logo.png"
          alt=""
          width={500}
          height={500}
          className="h-7 w-auto"
        />
        <span className="text-sm font-bold">Finnancer</span>
      </div>

      <nav className="flex flex-col gap-0.5 px-3 py-4">
        {navItems.map((item) => {
          const Icon = navIcons[item.label];
          const active = "active" in item && item.active;
          const group = "group" in item && item.group;
          return (
            <div
              key={item.label}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium ${
                active ? "bg-overlay-strong text-foreground" : "text-subtle"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
              {group && <ChevronDown className="ml-auto h-3.5 w-3.5 text-faint" />}
            </div>
          );
        })}

        <div className="my-1.5 h-px w-full bg-border" />

        <div className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-subtle">
          <Settings className="h-3.5 w-3.5" />
          Ajustes
        </div>
      </nav>
    </aside>
  );
}

function Topbar() {
  return (
    <div className="flex h-14 items-center justify-between gap-4 border-b border-border bg-background px-5">
      <div className="truncate text-xs text-muted-foreground">
        Acme S.A. de C.V.
        <span className="mx-2 text-border">·</span>
        <span className="text-subtle">Cierre fiscal 2025</span>
      </div>

      <div className="flex items-center gap-2.5">
        <label className="hidden items-center gap-1.5 rounded-full border border-border bg-overlay px-3 py-1.5 text-xs text-subtle @min-[520px]:flex">
          <Search className="h-3.5 w-3.5 shrink-0" />
          <input
            type="text"
            placeholder="Buscar…"
            aria-label="Buscar"
            autoComplete="off"
            className="w-24 bg-transparent text-foreground outline-none placeholder:text-subtle"
          />
        </label>
        <span className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary @min-[760px]:flex">
          <Sparkles className="h-3 w-3" />
          Prueba Pro · 14 días
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground">
          <Bell className="h-3.5 w-3.5" />
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
          UD
        </span>
      </div>
    </div>
  );
}

function PageHeader() {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-subtle">
          Hola, Usuario
        </p>
        <h3 className="mt-0.5 truncate font-display text-2xl font-bold tracking-tight">
          Resumen financiero
        </h3>
      </div>
      <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary ring-1 ring-primary/25 @min-[900px]:flex">
        <Sparkles className="h-3 w-3" />
        Cierre fiscal 2025 · 76% completo
      </span>
    </div>
  );
}

function Kpis() {
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      {kpis.map((kpi) => {
        const Icon = kpiIcons[kpi.label];
        return (
          <div
            key={kpi.label}
            className="rounded-xl border border-border bg-overlay-soft p-4"
          >
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon className="h-3.5 w-3.5 text-primary" />
              {kpi.label}
            </p>
            <p className="mt-1.5 font-display text-xl font-bold tracking-tight">
              {kpi.value}
            </p>
            <p
              className={`mt-0.5 text-[10px] font-medium ${
                kpi.positive ? "text-primary" : "text-subtle"
              }`}
            >
              {kpi.delta} vs mes anterior
            </p>
          </div>
        );
      })}
    </div>
  );
}

function CashFlow() {
  return (
    <div className="rounded-xl border border-border bg-overlay-soft p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold">Flujo de caja mensual</p>
        <span className="rounded-full bg-overlay-strong px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          2025
        </span>
      </div>
      <div className="flex h-28 gap-1.5">
        {cashFlow.map((bar, index) => (
          <div
            key={bar.month}
            className="group flex flex-1 flex-col items-center justify-end gap-1.5"
          >
            <div
              className={`relative w-full origin-bottom rounded-md transition-colors duration-200 ${
                bar.current
                  ? "bg-linear-to-t from-primary/30 to-primary"
                  : "bg-overlay-strong group-hover:bg-primary/40"
              }`}
              style={{
                height: `${(bar.ratio * 100).toFixed(0)}%`,
                animation: "grow-bar 0.9s cubic-bezier(0.22,1,0.36,1) both",
                animationDelay: `${1500 + index * 60}ms`,
              }}
            >
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 font-mono text-[9px] text-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                {bar.value}
              </span>
            </div>
            <span className="text-[10px] text-subtle">{bar.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Distribution() {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-overlay-soft p-4">
      <p className="mb-2 text-xs font-semibold">Distribución</p>
      <div className="donut mx-auto my-1 grid h-24 w-24 shrink-0 place-items-center rounded-full p-2">
        <div className="grid h-full w-full place-items-center rounded-full bg-background text-center">
          <div>
            <p className="text-[9px] text-subtle">Recuperado</p>
            <p className="font-display text-base font-bold">94.2%</p>
          </div>
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between pt-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Pagado
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-overlay-strong" />
          Pendiente
        </span>
      </div>
    </div>
  );
}

/** Miniatura del dashboard: ingresos, gastos, flujo de caja y distribución. */
export function DashboardPreview() {
  return (
    <div className="@container app-theme light flex bg-background text-left text-foreground">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <Topbar />
        <div className="p-5">
          <PageHeader />
          <Kpis />
          <div className="mt-4 grid gap-3 @min-[640px]:grid-cols-[1.7fr_1fr]">
            <CashFlow />
            <Distribution />
          </div>
        </div>
      </div>
    </div>
  );
}
