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
  Settings,
  SlidersHorizontal,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import type { ComponentType } from "react";
import {
  cashFlow,
  cashFlowMax,
  cashFlowPeriodLabel,
  expensesByCategory,
  expensesDonutGradient,
  kpis,
  navItems,
  previewSpaceName,
  previewUserName,
} from "./data";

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

const kpiIcons = {
  income: ArrowUpRight,
  expense: ArrowDownRight,
} as const;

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
        Espacio actual: {previewSpaceName}
      </div>

      <div className="flex items-center gap-2.5">
        <span className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary @min-[760px]:flex">
          <Sparkles className="h-3 w-3" />
          Plan personal
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground">
          <Bell className="h-3.5 w-3.5" />
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
          LA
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
          Hola, {previewUserName}
        </p>
        <h3 className="mt-0.5 truncate font-display text-2xl font-bold tracking-tight">
          Resumen financiero
        </h3>
      </div>
      <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-border bg-overlay px-2.5 py-1 text-[11px] font-medium text-muted-foreground @min-[900px]:flex">
        <SlidersHorizontal className="h-3 w-3" />
        Personalizar panel
      </span>
    </div>
  );
}

function Kpis() {
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      {kpis.map((kpi) => {
        const Icon = kpiIcons[kpi.icon];
        return (
          <div
            key={kpi.id}
            className="rounded-xl border border-border bg-surface p-4"
          >
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon
                className={`h-3.5 w-3.5 ${
                  kpi.icon === "expense" ? "text-red-400" : "text-primary"
                }`}
              />
              {kpi.label}
            </p>
            <p className="mt-1.5 font-display text-xl font-bold tracking-tight">
              {kpi.value}
            </p>
            <p className="mt-0.5 text-[10px] text-subtle">{kpi.note}</p>
          </div>
        );
      })}
    </div>
  );
}

function CashFlow() {
  return (
    <div className="flex h-full min-h-0 flex-col rounded-xl border border-border bg-surface p-4">
      <div className="flex shrink-0 items-center justify-between">
        <p className="text-xs font-semibold">Flujo de efectivo</p>
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {cashFlowPeriodLabel}
        </span>
      </div>

      <div className="mt-3 flex min-h-28 flex-1 flex-col">
        <div className="relative min-h-0 flex-1">
          <div className="absolute inset-0 flex items-end gap-2">
            {cashFlow.map((point, index) => {
              const incomeHeight = Math.max(6, (point.income / cashFlowMax) * 100);
              const expenseHeight = Math.max(6, (point.expense / cashFlowMax) * 100);

              return (
                <div
                  key={point.month}
                  className="flex h-full flex-1 items-end justify-center gap-0.5"
                >
                  <div
                    className="w-full max-w-2.5 origin-bottom rounded-t-sm bg-primary"
                    style={{
                      height: `${incomeHeight}%`,
                      animation: "grow-bar 0.9s cubic-bezier(0.22,1,0.36,1) both",
                      animationDelay: `${1500 + index * 60}ms`,
                    }}
                  />
                  <div
                    className="w-full max-w-2.5 origin-bottom rounded-t-sm bg-[#71717a]"
                    style={{
                      height: `${expenseHeight}%`,
                      animation: "grow-bar 0.9s cubic-bezier(0.22,1,0.36,1) both",
                      animationDelay: `${1560 + index * 60}ms`,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-1.5 flex shrink-0 gap-2">
          {cashFlow.map((point) => (
            <span
              key={point.month}
              className="flex-1 text-center text-[10px] text-subtle"
            >
              {point.month}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 flex shrink-0 items-center justify-center gap-4 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Ingresos
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#71717a]" />
          Gastos
        </span>
      </div>
    </div>
  );
}

function ExpensesByCategory() {
  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-surface p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold">Gastos por categoría</p>
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {expensesByCategory.periodLabel}
        </span>
      </div>

      <div
        className="relative mx-auto my-1 grid h-24 w-24 shrink-0 place-items-center rounded-full p-2"
        style={{ background: expensesDonutGradient }}
      >
        <div className="grid h-full w-full place-items-center rounded-full bg-background text-center">
          <div>
            <p className="text-[9px] text-subtle">Total de gastos</p>
            <p className="font-display text-sm font-bold">{expensesByCategory.total}</p>
          </div>
        </div>
      </div>

      <ul className="mt-auto space-y-1.5 pt-3">
        {expensesByCategory.slices.map((slice) => (
          <li
            key={slice.id}
            className="flex items-center justify-between gap-2 text-[10px]"
          >
            <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: slice.color }}
                aria-hidden
              />
              <span className="truncate">{slice.name}</span>
            </span>
            <span className="shrink-0 font-medium text-foreground">{slice.percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Miniatura del dashboard: KPIs, flujo de efectivo y gastos por categoría. */
export function DashboardPreview() {
  return (
    <div className="@container app-theme light flex bg-background text-left text-foreground">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <Topbar />
        <div className="p-5">
          <PageHeader />
          <Kpis />
          <div className="mt-4 grid items-stretch gap-3 @min-[640px]:grid-cols-[1.7fr_1fr]">
            <CashFlow />
            <ExpensesByCategory />
          </div>
        </div>
      </div>
    </div>
  );
}
