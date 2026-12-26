"use client";

import type { ComponentType } from "react";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRightLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Hash,
  Landmark,
  MessageSquareText,
  MoreHorizontal,
  Pencil,
  Tag,
  User,
  Wallet,
} from "lucide-react";

import {
  type PaymentMethod,
  type TransactionRecord,
  type TransactionStatus,
  type TransactionType,
} from "@/lib/services/transactions";

const TYPE_META: Record<
  TransactionType,
  {
    label: string;
    section: string;
    backLabel: string;
    title: string;
    subtitle: string;
    amountPrefix: "+" | "-" | "";
    amountClass: string;
  }
> = {
  income: {
    label: "Ingreso",
    section: "Ingresos",
    backLabel: "Volver a ingresos",
    title: "Detalle del ingreso",
    subtitle: "Consulta la información de esta transacción.",
    amountPrefix: "+",
    amountClass: "text-primary",
  },
  expense: {
    label: "Gasto",
    section: "Gastos",
    backLabel: "Volver a gastos",
    title: "Detalle del gasto",
    subtitle: "Consulta la información de esta transacción.",
    amountPrefix: "-",
    amountClass: "text-foreground",
  },
  transfer: {
    label: "Transferencia",
    section: "Transferencias",
    backLabel: "Volver a transferencias",
    title: "Detalle de la transferencia",
    subtitle: "Consulta la información de este movimiento.",
    amountPrefix: "",
    amountClass: "text-foreground",
  },
};

const STATUS_LABEL: Record<TransactionStatus, string> = {
  pending: "Pendiente",
  paid: "Pagado",
  collected: "Cobrado",
  completed: "Completada",
  cancelled: "Cancelada",
};

const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cash: "Efectivo",
  bank_transfer: "Transferencia bancaria",
  debit_card: "Tarjeta de débito",
  other: "Otro",
};

function blank(value: string | null | undefined) {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : "—";
}

function parseOccurredAt(value: string) {
  const [datePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const timePart = value.split("T")[1] ?? "00:00";
  const [hour, minute] = timePart.slice(0, 5).split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute);
}

function formatMoney(amount: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDateLong(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parseOccurredAt(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(parseOccurredAt(value));
}

function formatRegisteredAt(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(parseOccurredAt(value));
}

function isFinalStatus(status: TransactionStatus) {
  return status === "collected" || status === "paid" || status === "completed";
}

function StatusBadge({ status }: { status: TransactionStatus }) {
  const final = isFinalStatus(status);
  const Icon = final ? CheckCircle2 : Clock;

  return (
    <span
      className={`w-fit inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        final
          ? "bg-primary/10 text-primary ring-1 ring-primary/25"
          : "bg-overlay-strong text-muted-foreground"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {STATUS_LABEL[status]}
    </span>
  );
}

function InfoItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-overlay text-subtle">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wider text-faint">
          {label}
        </p>
        <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

export function TransactionDetail({
  transaction,
  onBack,
  onEdit,
}: {
  transaction: TransactionRecord;
  onBack: () => void;
  onEdit?: () => void;
}) {
  const meta = TYPE_META[transaction.type];
  const TypeIcon =
    transaction.type === "income"
      ? ArrowUpRight
      : transaction.type === "expense"
        ? ArrowDownRight
        : ArrowRightLeft;

  const impactAccount =
    transaction.type === "expense"
      ? transaction.from_account
      : transaction.type === "income"
        ? transaction.to_account
        : transaction.to_account;

  const impactAccountLabel =
    transaction.type === "expense"
      ? "Cuenta que registra el gasto"
      : transaction.type === "income"
        ? "Cuenta que recibe el ingreso"
        : "Cuenta que recibe la transferencia";

  const amountLabel = `${meta.amountPrefix}${formatMoney(transaction.amount)}`;
  const applied = isFinalStatus(transaction.status);

  console.log(transaction);

  const infoItems =
    transaction.type === "transfer"
      ? [
          {
            label: "Cuenta de origen",
            value: blank(transaction.from_account?.name),
            icon: Wallet,
          },
          {
            label: "Cuenta destino",
            value: blank(transaction.to_account?.name),
            icon: Landmark,
          },
          {
            label: "Referencia",
            value: blank(transaction.reference),
            icon: Hash,
          },
        ]
      : [
          {
            label: "Forma de pago",
            value: transaction.payment_method
              ? PAYMENT_LABEL[transaction.payment_method]
              : "—",
            icon: CreditCard,
          },
          {
            label: transaction.type === "income" ? "Cliente" : "Proveedor",
            value: blank(transaction.contact?.name),
            icon: User,
          },
          {
            label:
              transaction.type === "income"
                ? "Cuenta de destino"
                : "Cuenta de origen",
            value: blank(
              transaction.type === "income"
                ? transaction.to_account?.name
                : transaction.from_account?.name,
            ),
            icon: Landmark,
          },
          {
            label: "Categoría",
            value: blank(transaction.category?.name),
            icon: Tag,
          },
        ];

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-subtle transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {meta.backLabel}
      </button>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">
            Transacciones / {meta.section}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            {meta.title}
          </h1>
          <p className="mt-1 text-sm text-subtle">{meta.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onEdit}
            disabled={!onEdit}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-overlay px-4 py-2 text-sm font-medium text-subtle transition-colors hover:bg-overlay-strong hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Pencil className="h-4 w-4" />
            Editar
          </button>
          <button
            type="button"
            aria-label="Más acciones"
            disabled
            className="grid h-10 w-10 place-items-center rounded-full border border-border bg-overlay text-subtle disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <TypeIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-semibold tracking-tight">
                {transaction.concept}
              </h2>
              <p className="mt-0.5 text-sm text-subtle">
                {meta.label} · Transacción manual
              </p>
            </div>
          </div>
          <StatusBadge status={transaction.status} />
        </div>

        <p
          className={`mt-6 font-display text-3xl font-bold tracking-tight sm:text-4xl ${meta.amountClass}`}
        >
          {amountLabel}{" "}
          <span className="text-lg font-semibold text-muted-foreground">
            MXN
          </span>
        </p>

        <div className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-subtle" />
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-faint">
                Fecha de la transacción
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {formatDateLong(transaction.occurred_at)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-subtle" />
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-faint">
                Hora
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {formatTime(transaction.occurred_at)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold tracking-tight">
          Información de la transacción
        </h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {infoItems.map((item) => (
            <InfoItem
              key={item.label}
              label={item.label}
              value={item.value}
              icon={item.icon}
            />
          ))}
        </div>

        <div className="mt-5 border-t border-border pt-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-overlay text-subtle">
              <MessageSquareText className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-faint">
                Descripción / Notas
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">
                {blank(transaction.notes)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <Wallet className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-medium text-foreground">
                {blank(impactAccount?.name)}
              </p>
              <p className="mt-0.5 text-sm text-subtle">{impactAccountLabel}</p>
            </div>
          </div>
          <p className={`text-sm font-semibold tabular-nums ${meta.amountClass}`}>
            {amountLabel}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-border pt-4">
          <p className="text-sm text-subtle">Impacto en el saldo</p>
          <p
            className={`text-sm font-medium ${
              applied ? "text-primary" : "text-muted-foreground"
            }`}
          >
            {applied ? "Aplicado" : "Pendiente"}
          </p>
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-border bg-surface">
        <div className="border-b border-border px-5 py-4">
          <h3 className="font-display text-base font-semibold tracking-tight">
            Información de registro
          </h3>
        </div>
        <dl>
          {[
            { label: "Origen", value: "Registro manual" },
            {
              label: "Fecha de creación",
              value: formatRegisteredAt(transaction.occurred_at),
            },
            { label: "Registrado por", value: transaction.creator?.name ?? "—" },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-start justify-between gap-6 border-b border-border px-5 py-3 last:border-b-0"
            >
              <dt className="text-sm text-subtle">{row.label}</dt>
              <dd className="text-right text-sm font-medium text-foreground">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
