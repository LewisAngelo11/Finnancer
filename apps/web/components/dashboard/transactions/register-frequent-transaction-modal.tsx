"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Bookmark,
  Clock,
  ExternalLink,
  ShoppingCart,
} from "lucide-react";

import { DateInput } from "../../ui/date-input";
import { TimeInput } from "../../ui/time-input";
import { GsapZoomModalShell } from "../gsap-zoom-modal-shell";
import type { ModalOrigin } from "../../auth-modal-shell";
import type { FrequentTransactionRecord } from "@/lib/services/frequent-transactions";
import type { TransactionType } from "@/lib/services/transactions";

const fieldClasses =
  "relative flex items-center gap-3 rounded-xl border border-border bg-overlay px-4 transition-colors focus-within:border-primary/50";

const inputClasses =
  "w-full bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-faint";

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";

const TYPE_COPY: Record<
  TransactionType,
  {
    badge: string;
    badgeClass: string;
    icon: typeof ShoppingCart;
    accountLabel: string;
    contactLabel: string | null;
  }
> = {
  expense: {
    badge: "Gasto",
    badgeClass: "text-red-400",
    icon: ShoppingCart,
    accountLabel: "Cuenta de origen",
    contactLabel: "Contacto",
  },
  income: {
    badge: "Ingreso",
    badgeClass: "text-primary",
    icon: ArrowUpRight,
    accountLabel: "Cuenta destino",
    contactLabel: "Cliente",
  },
  transfer: {
    badge: "Transferencia",
    badgeClass: "text-sky-400",
    icon: ArrowLeftRight,
    accountLabel: "Cuenta de origen",
    contactLabel: null,
  },
};

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function nowDateValue() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

function nowTimeValue() {
  const now = new Date();
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
}

function formatAmountInput(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "";
  return value.toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

type SummaryRow = {
  label: string;
  value: string;
};

function buildSummaryRows(frequent: FrequentTransactionRecord): SummaryRow[] {
  const copy = TYPE_COPY[frequent.type];
  const rows: SummaryRow[] = [];

  if (frequent.type === "transfer") {
    rows.push({
      label: "Cuenta de origen",
      value: frequent.from_account?.name ?? "Sin cuenta",
    });
    rows.push({
      label: "Cuenta destino",
      value: frequent.to_account?.name ?? "Sin cuenta",
    });
    return rows;
  }

  const accountName =
    frequent.type === "income"
      ? frequent.to_account?.name
      : frequent.from_account?.name;

  rows.push({
    label: copy.accountLabel,
    value: accountName ?? "Sin cuenta asignada",
  });

  rows.push({
    label: "Categoría",
    value: frequent.category?.name ?? "Sin categoría",
  });

  if (copy.contactLabel) {
    rows.push({
      label: copy.contactLabel,
      value: frequent.contact?.name ?? "Sin contacto",
    });
  }

  return rows;
}

export type RegisterFrequentTransactionModalProps = {
  open: boolean;
  frequent: FrequentTransactionRecord | null;
  origin?: ModalOrigin | null;
  onClose: () => void;
};

/**
 * Modal para registrar un movimiento real a partir de una plantilla frecuente.
 * Solo diseño/UI por ahora: no llama a la API.
 * La nota adicional se prellena desde la plantilla pero solo viaja con la
 * transacción (no se escribe de vuelta en el frecuente).
 */
export function RegisterFrequentTransactionModal({
  open,
  frequent,
  origin = null,
  onClose,
}: RegisterFrequentTransactionModalProps) {
  const titleId = useId();
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [useCurrentDateTime, setUseCurrentDateTime] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!open || !frequent) return;

    setAmount(formatAmountInput(frequent.default_amount));
    setDate("");
    setTime("");
    setUseCurrentDateTime(false);
    setNotes(frequent.notes ?? "");
  }, [open, frequent]);

  const copy = frequent ? TYPE_COPY[frequent.type] : null;
  const TypeIcon = copy?.icon ?? Bookmark;
  const summaryRows = frequent ? buildSummaryRows(frequent) : [];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Lógica de API pendiente.
  }

  return (
    <GsapZoomModalShell
      open={open && frequent !== null}
      onClose={onClose}
      origin={origin}
      labelledBy={titleId}
      panelClassName="relative h-dvh w-full sm:h-auto sm:max-w-[38.4rem]"
    >
      {frequent && copy ? (
        <>
          <div className="border-b border-border px-5 py-5 pr-14 sm:px-7">
            <h2
              id={titleId}
              className="font-display text-xl font-bold tracking-tight"
            >
              Registrar transacción
            </h2>
            <p className="mt-1 text-sm text-subtle">
              Registra una nueva transacción a partir de esta transacción
              frecuente.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-overlay px-4 py-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-overlay-strong text-foreground">
                <TypeIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {frequent.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-subtle">
                  <Bookmark className="h-3 w-3 shrink-0" />
                  Transacción frecuente
                </p>
              </div>
              <span
                className={`shrink-0 text-sm font-semibold ${copy.badgeClass}`}
              >
                {copy.badge}
              </span>
            </div>

            <dl className="space-y-2.5 border-b border-border pb-5">
              {summaryRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 text-sm"
                >
                  <dt className="text-subtle">{row.label}</dt>
                  <dd className="text-right font-medium text-foreground">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div>
              <label htmlFor="register-frequent-amount" className={labelClasses}>
                Monto de la transacción
              </label>
              <div className={fieldClasses}>
                <span className="shrink-0 text-sm font-medium text-subtle">$</span>
                <input
                  id="register-frequent-amount"
                  type="text"
                  inputMode="decimal"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  className={`${inputClasses} font-semibold tabular-nums`}
                />
                <span className="shrink-0 text-xs font-medium text-faint">MXN</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="register-frequent-date" className={labelClasses}>
                    Fecha
                  </label>
                  <DateInput
                    id="register-frequent-date"
                    required
                    disabled={useCurrentDateTime}
                    value={date}
                    onValueChange={setDate}
                  />
                </div>
                <div>
                  <label htmlFor="register-frequent-time" className={labelClasses}>
                    Hora
                  </label>
                  <TimeInput
                    id="register-frequent-time"
                    required
                    disabled={useCurrentDateTime}
                    value={time}
                    onValueChange={setTime}
                  />
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={useCurrentDateTime}
                onClick={() => {
                  setUseCurrentDateTime((prev) => {
                    if (prev) {
                      setDate("");
                      setTime("");
                      return false;
                    }
                    setDate(nowDateValue());
                    setTime(nowTimeValue());
                    return true;
                  });
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  useCurrentDateTime
                    ? "border-primary/25 bg-primary/10"
                    : "border-border bg-overlay hover:border-border"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Clock
                    className={`h-4 w-4 shrink-0 ${
                      useCurrentDateTime ? "text-primary" : "text-subtle"
                    }`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      useCurrentDateTime ? "text-foreground" : "text-subtle"
                    }`}
                  >
                    Poner fecha y hora actual
                  </span>
                </span>
                <span
                  aria-hidden
                  className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                    useCurrentDateTime ? "bg-primary" : "bg-border"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-surface shadow-sm transition-transform ${
                      useCurrentDateTime ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </span>
              </button>
            </div>

            <div>
              <label htmlFor="register-frequent-notes" className={labelClasses}>
                Nota adicional{" "}
                <span className="normal-case text-faint">· opcional</span>
              </label>
              <div className="relative rounded-xl border border-border bg-overlay px-4 transition-colors focus-within:border-primary/50">
                <textarea
                  id="register-frequent-notes"
                  rows={3}
                  placeholder="Añade una nota a esta operación..."
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className="w-full resize-none bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-faint"
                />
              </div>
            </div>

            <button
              type="button"
              className="inline-flex items-center gap-2 text-sm font-medium text-subtle transition-colors hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Editar otros datos de la operación
            </button>

            <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-glow inline-flex items-center justify-center rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
              >
                Registrar transacción
              </button>
            </div>
          </form>
        </>
      ) : null}
    </GsapZoomModalShell>
  );
}
