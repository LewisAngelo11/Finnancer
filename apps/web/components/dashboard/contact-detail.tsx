"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Building2,
  ChevronDown,
  FileText,
  Pencil,
  Plus,
  UserRound,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ContactKind } from "@/components/dashboard/contact-form-dialog";

export type ContactSummary = {
  name: string;
  kind: ContactKind;
  email: string;
  phone: string;
  rfc: string;
  status: "Activo" | "Inactivo";
  createdAt: string;
};

type DetailTab = "resumen" | "movimientos" | "facturas";
type ActivityFilter = "todo" | "ventas" | "compras";

type PreviewMovement = {
  date: string;
  concept: string;
  type: "Ingreso" | "Gasto" | "Cobro parcial";
  status: "Cobrado" | "Pagado" | "Parcial";
  amount: number;
  side: "ventas" | "compras";
};

// Cifras del bosquejo. Se reemplazan cuando existan movimientos y facturas.
const previewSeries = [
  { month: "May", income: 22000, expense: 10000 },
  { month: "Jun", income: 34000, expense: 15000 },
  { month: "Jul", income: 32000, expense: 14000 },
  { month: "Ago", income: 40000, expense: 22000 },
  { month: "Sep", income: 50000, expense: 34000 },
  { month: "Oct", income: 47000, expense: 28000 },
];

const previewMovements: PreviewMovement[] = [
  {
    date: "20 oct 2026",
    concept: "Servicio de mantenimiento",
    type: "Ingreso",
    status: "Cobrado",
    amount: 15000,
    side: "ventas",
  },
  {
    date: "18 oct 2026",
    concept: "Compra de materiales",
    type: "Gasto",
    status: "Pagado",
    amount: -8500,
    side: "compras",
  },
  {
    date: "15 oct 2026",
    concept: "Factura FAC-002",
    type: "Cobro parcial",
    status: "Parcial",
    amount: 5000,
    side: "ventas",
  },
];

const clientMetrics = [
  { label: "Total facturado", amount: 85000 },
  { label: "Cobrado", amount: 60000 },
  { label: "Por cobrar", amount: 25000 },
];

const supplierMetrics = [
  { label: "Total de compras", amount: 48500 },
  { label: "Pagado", amount: 36500 },
  { label: "Por pagar", amount: 12000 },
];

const registrationDateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Mexico_City",
});

const axisTick = { fill: "var(--subtle)", fontSize: 11 };
const expenseColor = "#f87171";

function finiteAmount(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function formatMoney(amount: unknown) {
  const formatted = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  }).format(finiteAmount(amount));

  return `${formatted} MXN`;
}

function formatAxisAmount(value: unknown) {
  const amount = finiteAmount(value);
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function blank(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "—";
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const particles = new Set(["de", "del", "la", "las", "los", "el", "y", "e"]);
  const significant = parts.filter((part) => !particles.has(part.toLocaleLowerCase("es")));
  const source = significant.length >= 2 ? significant : parts;
  const letters = `${source[0]?.[0] ?? ""}${source[1]?.[0] ?? ""}`;
  return letters.toLocaleUpperCase("es") || "—";
}

function formatRegisteredAt(value: string) {
  if (value.trim() === "") return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return registrationDateFormatter.format(date);
}

function kindPhrase(kind: ContactKind) {
  if (kind === "Ambos") return "Cliente y proveedor";
  return kind;
}

function ActivityTable({ rows }: { rows: PreviewMovement[] }) {
  return (
    <div className="min-w-0 max-w-full overflow-x-auto">
      <table className="w-full min-w-160 text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs font-medium uppercase tracking-wide text-faint">
            <th className="px-5 py-3 font-medium">Fecha</th>
            <th className="px-5 py-3 font-medium">Concepto</th>
            <th className="px-5 py-3 font-medium">Tipo</th>
            <th className="px-5 py-3 font-medium">Estado</th>
            <th className="px-5 py-3 text-right font-medium">Importe</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={`${row.date}-${row.concept}`}>
              <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">{row.date}</td>
              <td className="whitespace-nowrap px-5 py-3.5 font-medium text-foreground">{row.concept}</td>
              <td className="whitespace-nowrap px-5 py-3.5">
                <TypePill type={row.type} />
              </td>
              <td className={`whitespace-nowrap px-5 py-3.5 text-sm font-medium ${statusClass(row.status)}`}>
                {row.status}
              </td>
              <td
                className={`whitespace-nowrap px-5 py-3.5 text-right font-semibold ${
                  row.amount < 0 ? "text-foreground" : "text-primary"
                }`}
              >
                {row.amount < 0 ? "−" : "+"}
                {formatMoney(Math.abs(row.amount))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TypePill({ type }: { type: PreviewMovement["type"] }) {
  const classes =
    type === "Ingreso"
      ? "bg-primary/10 text-primary"
      : type === "Gasto"
        ? "bg-overlay-strong text-muted-foreground"
        : "bg-sky-500/10 text-sky-700";

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${classes}`}>{type}</span>
  );
}

function statusClass(status: PreviewMovement["status"]) {
  if (status === "Cobrado") return "text-primary";
  if (status === "Parcial") return "text-amber-600";
  return "text-muted-foreground";
}

function SummaryCard({
  title,
  eyebrow,
  icon: Icon,
  metrics,
  note,
}: {
  title: string;
  eyebrow: string;
  icon: typeof UserRound;
  metrics: { label: string; amount: number }[];
  note: string;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </p>
        <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">{eyebrow}</span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-xl border border-border bg-overlay-soft px-4 py-3">
            <p className="text-xs text-subtle">{metric.label}</p>
            <p className="mt-1 font-display text-base font-bold tracking-tight text-foreground">
              {formatMoney(metric.amount)}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-subtle">{note}</p>
    </section>
  );
}

function ActivityChart({
  showIncome,
  showExpense,
}: {
  showIncome: boolean;
  showExpense: boolean;
}) {
  return (
    <section className="flex h-full min-w-0 flex-col rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Actividad financiera</h2>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {showIncome ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Ingresos
            </span>
          ) : null}
          {showExpense ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: expenseColor }} />
              Gastos
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-4 h-64 min-h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={previewSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="month" tick={axisTick} tickLine={false} axisLine={false} dy={8} />
            <YAxis
              domain={[0, 60000]}
              ticks={[0, 20000, 40000, 60000]}
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatAxisAmount}
              width={72}
            />
            <Tooltip
              cursor={{ stroke: "var(--border)" }}
              formatter={(value, name) => [
                formatMoney(value),
                name === "income" ? "Ingresos" : "Gastos",
              ]}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 12,
                fontSize: 12,
                color: "var(--foreground)",
              }}
            />
            {showIncome ? (
              <Line
                type="monotone"
                dataKey="income"
                name="income"
                stroke="var(--primary)"
                strokeWidth={2}
                dot={{ r: 3, fill: "var(--primary)", stroke: "var(--surface)", strokeWidth: 2 }}
                activeDot={{ r: 4 }}
              />
            ) : null}
            {showExpense ? (
              <Line
                type="monotone"
                dataKey="expense"
                name="expense"
                stroke={expenseColor}
                strokeWidth={2}
                dot={{ r: 3, fill: expenseColor, stroke: "var(--surface)", strokeWidth: 2 }}
                activeDot={{ r: 4 }}
              />
            ) : null}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export function ContactDetail({
  contact,
  onBack,
  onEdit,
}: {
  contact: ContactSummary;
  onBack: () => void;
  onEdit: (trigger: HTMLElement) => void;
}) {
  const [tab, setTab] = useState<DetailTab>("resumen");
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("todo");
  const showsClient = contact.kind === "Cliente" || contact.kind === "Ambos";
  const showsSupplier = contact.kind === "Proveedor" || contact.kind === "Ambos";
  const kindSide = contact.kind === "Cliente" ? "ventas" : contact.kind === "Proveedor" ? "compras" : null;
  const movementsForKind = previewMovements.filter((movement) =>
    kindSide ? movement.side === kindSide : true,
  );
  const visibleMovements = movementsForKind.filter((movement) => {
    if (activityFilter === "ventas") return movement.side === "ventas";
    if (activityFilter === "compras") return movement.side === "compras";
    return true;
  });
  const details = [
    { label: "RFC", value: blank(contact.rfc) },
    { label: "Correo", value: blank(contact.email) },
    { label: "Teléfono", value: blank(contact.phone) },
    { label: "Tipo de contacto", value: kindPhrase(contact.kind) },
  ];
  const tabs: { id: DetailTab; label: string }[] = [
    { id: "resumen", label: "Resumen" },
    { id: "movimientos", label: "Movimientos" },
    { id: "facturas", label: "Facturas" },
  ];
  const filters: { id: ActivityFilter; label: string }[] =
    contact.kind === "Ambos"
      ? [
          { id: "todo", label: "Todo" },
          { id: "ventas", label: "Ventas y cobros" },
          { id: "compras", label: "Compras y pagos" },
        ]
      : [];

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-subtle transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a mis contactos
      </button>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-4 sm:items-center">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary/15 text-base font-semibold text-primary">
            {initials(contact.name)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{contact.name}</h1>
              {showsClient ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  <UserRound className="h-3.5 w-3.5" />
                  Cliente
                </span>
              ) : null}
              {showsSupplier ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  <Building2 className="h-3.5 w-3.5" />
                  Proveedor
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-subtle">
              Contacto {contact.status === "Activo" ? "activo" : "inactivo"} · Registrado el{" "}
              {formatRegisteredAt(contact.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={(event) => onEdit(event.currentTarget)}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-overlay"
          >
            <Pencil className="h-4 w-4" />
            Editar contacto
          </button>
          <button
            type="button"
            className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-button px-4 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover"
          >
            <Plus className="h-4 w-4" />
            Registrar movimiento
          </button>
        </div>
      </div>

      <div className="scrollbar-hidden mt-6 flex gap-6 overflow-x-auto border-b border-border" role="tablist" aria-label="Secciones del contacto">
        {tabs.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(item.id)}
              className={`-mb-px shrink-0 border-b-2 pb-3 text-sm font-medium transition-colors ${
                selected
                  ? "border-primary text-foreground"
                  : "border-transparent text-subtle hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "resumen" ? (
        <div className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-lg font-semibold">Resumen financiero</h2>
            <span className="inline-flex w-fit items-center gap-1 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground">
              Últimos 30 días
              <ChevronDown className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className={`mt-4 grid gap-4 ${showsClient && showsSupplier ? "lg:grid-cols-2" : ""}`}>
            {showsClient ? (
              <SummaryCard
                title="Como cliente"
                eyebrow="Ventas y cobros"
                icon={UserRound}
                metrics={clientMetrics}
                note="4 facturas · 1 vencida"
              />
            ) : null}
            {showsSupplier ? (
              <SummaryCard
                title="Como proveedor"
                eyebrow="Compras y pagos"
                icon={Building2}
                metrics={supplierMetrics}
                note="3 facturas · 1 pendiente"
              />
            ) : null}
          </div>

          <div className="mt-4 grid items-stretch gap-4 lg:grid-cols-5">
            <div className="min-w-0 lg:col-span-3">
              <ActivityChart showIncome={showsClient} showExpense={showsSupplier} />
            </div>
            <section className="min-w-0 rounded-2xl border border-border bg-surface lg:col-span-2">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-display text-lg font-semibold">Información del contacto</h2>
              </div>
              <dl>
                {details.map((detail) => (
                  <div key={detail.label} className="flex items-start justify-between gap-6 px-5 py-3.5">
                    <dt className="text-sm text-subtle">{detail.label}</dt>
                    <dd className="text-right text-sm font-medium text-foreground">{detail.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <section className="mt-4 min-w-0 overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-lg font-semibold">Actividad reciente</h2>
              {filters.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {filters.map((filter) => {
                  const selected = activityFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setActivityFilter(filter.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? "bg-overlay-strong text-foreground"
                          : "text-subtle hover:bg-overlay hover:text-foreground"
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
              ) : null}
            </div>
            <ActivityTable rows={visibleMovements} />
            <div className="border-t border-border px-5 py-3">
              <button
                type="button"
                onClick={() => setTab("movimientos")}
                className="text-sm font-medium text-subtle transition-colors hover:text-foreground"
              >
                Ver todos los movimientos →
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {tab === "movimientos" ? (
        <section className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-lg font-semibold">Movimientos</h2>
            <p className="mt-0.5 text-sm text-subtle">
              {contact.kind === "Cliente"
                ? "Ventas y cobros de este contacto."
                : contact.kind === "Proveedor"
                  ? "Compras y pagos de este contacto."
                  : "Ventas, cobros, compras y pagos de este contacto."}
            </p>
          </div>
          <ActivityTable rows={movementsForKind} />
        </section>
      ) : null}

      {tab === "facturas" ? (
        <section className="mt-6 rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            <FileText className="h-5 w-5" />
          </span>
          <p className="mt-4 font-display text-base font-semibold">Las facturas aparecerán aquí</p>
          <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-subtle">
            {contact.kind === "Cliente"
              ? "Cuando emitas facturas a este cliente, las vas a consultar en esta sección."
              : contact.kind === "Proveedor"
                ? "Cuando recibas facturas de este proveedor, las vas a consultar en esta sección."
                : "Cuando este contacto tenga facturas emitidas o recibidas, las vas a consultar en esta sección."}
          </p>
        </section>
      ) : null}
    </div>
  );
}
