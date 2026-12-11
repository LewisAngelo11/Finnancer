"use client";

import { useEffect, useMemo, useState, type SubmitEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRightLeft,
  BookmarkPlus,
  Check,
  CheckCircle,
  CheckCircle2,
  Clock,
  Loader2,
  DollarSign,
  Hash,
  MessageSquareText,
  PenLine,
  Wallet,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { Select } from "../../../ui/select";
import { DateInput } from "../../../ui/date-input";
import { TimeInput } from "../../../ui/time-input";
import { MoneyInput } from "../../../ui/money-input";
import { ApiError } from "@/lib/services/api";
import {
  listFinancialAccounts,
  type FinancialAccount,
} from "@/lib/services/accounts";
import {
  createTransaction,
  updateTransaction,
  type TransactionInput,
  type TransactionRecord,
} from "@/lib/services/transactions";
import { isDateTimeInFuture } from "@/lib/utils/is-date-time-in-future";
import { TransactionScheduleSection } from "../transaction-schedule-section";

const fieldClasses =
  "relative flex items-center gap-3 rounded-xl border border-border bg-overlay px-4";

const inputClasses =
  "w-full bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-faint";

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";

function formatBalance(amount: number, currency: string) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

function splitOccurredAt(occurredAt: string) {
  const [datePart, timePart = ""] = occurredAt.split("T");
  return {
    date: datePart,
    time: timePart.slice(0, 5),
  };
}

export function TransferForm({
  onCancel,
  transaction = null,
  onCreateFrequent,
}: {
  onCancel?: () => void;
  transaction?: TransactionRecord | null;
  onCreateFrequent?: () => void;
}) {
  const editing = transaction !== null;
  const initialOccurred = transaction
    ? splitOccurredAt(transaction.occurred_at)
    : { date: "", time: "" };

  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [concepto, setConcepto] = useState(transaction?.concept ?? "");
  const [cuentaOrigenId, setCuentaOrigenId] = useState(
    transaction?.from_account_id ?? "",
  );
  const [cuentaDestinoId, setCuentaDestinoId] = useState(
    transaction?.to_account_id ?? "",
  );
  const [fecha, setFecha] = useState(initialOccurred.date);
  const [hora, setHora] = useState(initialOccurred.time);
  const [estado, setEstado] = useState<"completed" | "pending">(
    transaction?.status === "pending" ? "pending" : "completed",
  );
  const [programmed, setProgrammed] = useState(false);
  const [monto, setMonto] = useState(
    transaction ? String(transaction.amount) : "",
  );
  const [referencia, setReferencia] = useState(transaction?.reference ?? "");
  const [notas, setNotas] = useState(transaction?.notes ?? "");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const isCompleted = transaction?.status === "completed";

  useEffect(() => {
    let active = true;

    const loadAccounts = async () => {
      try {
        const cuentas = await listFinancialAccounts();
        if (!active) return;

        setAccounts(cuentas);
        setLoadError("");

        if (!editing) {
          if (cuentas.length >= 1 && !cuentaOrigenId) {
            setCuentaOrigenId(cuentas[0].id);
          }
          if (cuentas.length >= 2 && !cuentaDestinoId) {
            setCuentaDestinoId(cuentas[1].id);
          }
        }
      } catch (error: unknown) {
        if (!active) return;
        setLoadError(
          error instanceof ApiError
            ? error.message
            : "No se pudieron cargar las cuentas.",
        );
      }
    };

    loadAccounts();

    return () => {
      active = false;
    };
  }, []);

  const cuentaOrigen = useMemo(
    () => accounts.find((cuenta) => cuenta.id === cuentaOrigenId),
    [accounts, cuentaOrigenId],
  );

  const cuentaDestino = useMemo(
    () => accounts.find((cuenta) => cuenta.id === cuentaDestinoId),
    [accounts, cuentaDestinoId],
  );

  const opcionesOrigen = accounts.map((cuenta) => ({
    value: cuenta.id,
    label: cuenta.name,
  }));

  const opcionesDestino = accounts
    .filter((cuenta) => cuenta.id !== cuentaOrigenId)
    .map((cuenta) => ({
      value: cuenta.id,
      label: cuenta.name,
    }));

  function swapCuentas() {
    if (isCompleted || !cuentaOrigenId || !cuentaDestinoId) return;
    setCuentaOrigenId(cuentaDestinoId);
    setCuentaDestinoId(cuentaOrigenId);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setLoadError("");

      if (!fecha || !hora) {
        setLoadError("Fecha y hora son requeridos.");
        return;
      }

      const montoSinFormato = monto.replace(/[^\d.]/g, "");
      const fromAccountId = cuentaOrigenId.trim() === "" ? null : cuentaOrigenId;
      const toAccountId = cuentaDestinoId.trim() === "" ? null : cuentaDestinoId;
      const referenceFormat = referencia.trim() === "" ? null : referencia.trim();
      const notesFormat = notas.trim() === "" ? null : notas.trim();

      const body: TransactionInput = {
        type: "transfer",
        concept: concepto,
        amount: Number(montoSinFormato),
        date: fecha,
        time: hora,
        reference: referenceFormat,
        from_account_id: fromAccountId,
        to_account_id: toAccountId,
        status: estado,
        notes: notesFormat,
      };

      if (editing && transaction) {
        await updateTransaction(transaction.id, body);
        toast.success("¡Transacción actualizada con éxito!", {
          icon: <CheckCircle className="h-5 w-5 text-primary" />,
        });
      } else {
        await createTransaction(body);
        toast.success("¡Transacción creada con éxito!", {
          icon: <CheckCircle className="h-5 w-5 text-primary" />,
        });

        setConcepto("");
        setMonto("");
        setFecha("");
        setHora("");
        setEstado("completed");
        setReferencia("");
        setNotas("");
        setProgrammed(false);

        if (accounts.length >= 1) {
          setCuentaOrigenId(accounts[0].id);
        } else {
          setCuentaOrigenId("");
        }
        if (accounts.length >= 2) {
          setCuentaDestinoId(accounts[1].id);
        } else {
          setCuentaDestinoId("");
        }
      }

      onCancel?.();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message, {
          icon: <XCircle className="h-5 w-5 text-red-400" />,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  const isDateFuture = isDateTimeInFuture(fecha, hora);

  useEffect(() => {
    if (isDateFuture && estado !== "pending") {
      setEstado("pending");
    }
  }, [isDateFuture, estado]);

  return (
    <>
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-2 text-sm font-medium text-subtle transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a transferencias
      </button>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">
            {editing ? "Editar movimiento" : "Nuevo movimiento"}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            {editing ? "Editar transferencia" : "Registrar transferencia"}
          </h1>
          <p className="mt-1 text-sm text-subtle">
            {editing
              ? "Actualiza los datos de esta transferencia."
              : "Mueve fondos entre cuentas propias sin registrarlos como ingreso o gasto."}
          </p>
        </div>

        {!editing ? (
          <button
            type="button"
            onClick={onCreateFrequent}
            className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-overlay px-4 py-2 text-sm font-medium text-subtle transition-colors hover:bg-overlay-strong hover:text-foreground sm:self-auto"
          >
            <BookmarkPlus className="h-4 w-4" />
            Agregar frecuente
          </button>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="mb-7 grid gap-4 rounded-2xl border border-border bg-overlay-soft p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-3 sm:p-5">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-faint">
              Cuenta de origen
            </p>
            <p className="mt-1 truncate font-medium text-foreground">
              {cuentaOrigen?.name ?? "Selecciona una cuenta"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {cuentaOrigen
                ? formatBalance(
                    cuentaOrigen.current_balance,
                    cuentaOrigen.currency,
                  )
                : "Cuenta que envía los fondos"}
            </p>
          </div>

          <button
            type="button"
            onClick={swapCuentas}
            disabled={isCompleted || !cuentaOrigenId || !cuentaDestinoId}
            aria-label="Intercambiar cuentas"
            className="mx-auto grid h-11 w-11 shrink-0 place-items-center rounded-full bg-button text-button-foreground transition-colors hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowRightLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0 sm:text-right">
            <p className="text-[11px] font-medium uppercase tracking-wider text-faint">
              Cuenta destino
            </p>
            <p className="mt-1 truncate font-medium text-foreground">
              {cuentaDestino?.name ?? "Selecciona una cuenta"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {cuentaDestino
                ? formatBalance(
                    cuentaDestino.current_balance,
                    cuentaDestino.currency,
                  )
                : "Cuenta que recibe los fondos"}
            </p>
          </div>
        </div>

        <div className="mb-6 flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
            01
          </span>
          <div>
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Información del movimiento
            </h2>
            <p className="mt-0.5 text-sm text-subtle">
              Datos principales de la transferencia
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="transfer-concept" className={labelClasses}>
              Concepto <span className="text-primary">*</span>
            </label>
            <div className={`${fieldClasses} transition-colors focus-within:border-primary/50`}>
              <PenLine className="h-4 w-4 shrink-0 text-subtle" />
              <input
                id="transfer-concept"
                type="text"
                required
                value={concepto}
                onChange={(event) => setConcepto(event.target.value)}
                placeholder="Ej. Fondeo de cuenta operativa"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="transfer-origin" className={labelClasses}>
                Cuenta de origen
                <AnimatePresence initial={false} mode="wait">
                  {estado === "completed" ? (
                    <motion.span
                      key="required"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="text-primary"
                    >
                      {" "}
                      *
                    </motion.span>
                  ) : (
                    <motion.span
                      key="opcional"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="normal-case text-faint"
                    >
                      {" "}
                      · opcional
                    </motion.span>
                  )}
                </AnimatePresence>
              </label>
              <Select
                id="transfer-origin"
                label="Cuenta de origen"
                required={estado === "completed"}
                value={cuentaOrigenId}
                onValueChange={(value) => {
                  setCuentaOrigenId(value);
                  if (value === cuentaDestinoId) {
                    setCuentaDestinoId("");
                  }
                }}
                options={opcionesOrigen}
                icon={Wallet}
                disabled={opcionesOrigen.length === 0 || isCompleted}
              />
            </div>
            <div>
              <label htmlFor="transfer-destination" className={labelClasses}>
                Cuenta destino
                <AnimatePresence initial={false} mode="wait">
                  {estado === "completed" ? (
                    <motion.span
                      key="required"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="text-primary"
                    >
                      {" "}
                      *
                    </motion.span>
                  ) : (
                    <motion.span
                      key="opcional"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="normal-case text-faint"
                    >
                      {" "}
                      · opcional
                    </motion.span>
                  )}
                </AnimatePresence>
              </label>
              <Select
                id="transfer-destination"
                label="Cuenta destino"
                required={estado === "completed"}
                value={cuentaDestinoId}
                onValueChange={setCuentaDestinoId}
                options={opcionesDestino}
                icon={Wallet}
                disabled={opcionesDestino.length === 0 || isCompleted}
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="transfer-date" className={labelClasses}>
                {programmed ? "Próxima ejecución" : "Fecha"}{" "}
                <span className="text-primary">*</span>
              </label>
              <DateInput
                id="transfer-date"
                required
                value={fecha}
                onValueChange={setFecha}
                disabled={isCompleted}
              />
            </div>
            <div>
              <label htmlFor="transfer-time" className={labelClasses}>
                Hora <span className="text-primary">*</span>
              </label>
              <TimeInput
                id="transfer-time"
                required
                value={hora}
                onValueChange={setHora}
                disabled={isCompleted}
              />
            </div>
            <div>
              <label htmlFor="transfer-reference" className={labelClasses}>
                Referencia{" "}
                <span className="normal-case text-faint">· opcional</span>
              </label>
              <div className={`${fieldClasses} transition-colors focus-within:border-primary/50`}>
                <Hash className="h-4 w-4 shrink-0 text-subtle" />
                <input
                  id="transfer-reference"
                  type="text"
                  value={referencia}
                  onChange={(event) => setReferencia(event.target.value)}
                  placeholder="Ej. SPEI-000000"
                  className={inputClasses}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <label htmlFor="transfer-amount" className={labelClasses}>
                Monto a transferir <span className="text-primary">*</span>
              </label>
              <div
                className={[
                  fieldClasses,
                  isCompleted
                    ? "cursor-not-allowed border-border opacity-60"
                    : "transition-colors focus-within:border-primary/50",
                ].join(" ")}
              >
                <DollarSign className="h-4 w-4 shrink-0 text-subtle" />
                <MoneyInput
                  id="transfer-amount"
                  required
                  value={monto}
                  onChange={setMonto}
                  placeholder="0.00"
                  className={`${inputClasses} font-semibold tabular-nums`}
                  disabled={isCompleted}
                />
                <span className="shrink-0 text-xs font-medium text-faint">
                  MXN
                </span>
              </div>
            </div>

            <div>
              <span className={labelClasses}>Estado</span>
              <div className="grid grid-cols-2 gap-2">
                {(["completed", "pending"] as const).map((option) => {
                  const Icon = option === "completed" ? CheckCircle2 : Clock;
                  const active = estado === option;
                  const disabled =
                    (option === "pending" && isCompleted)
                    || (option === "completed" && isDateFuture);
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      disabled={disabled}
                      onClick={() => setEstado(option)}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        active
                          ? "border-transparent bg-primary/10 text-primary ring-1 ring-primary/25"
                          : "border-border bg-overlay text-subtle hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {option === "completed" ? "Completada" : "Pendiente"}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {!editing ? (
            <TransactionScheduleSection
              idPrefix="transfer"
              programmed={programmed}
              onProgrammedChange={setProgrammed}
            />
          ) : null}

          <div>
            <label htmlFor="transfer-notes" className={labelClasses}>
              Notas internas{" "}
              <span className="normal-case text-faint">· opcional</span>
            </label>
            <div className="relative flex items-start gap-3 rounded-xl border border-border bg-overlay px-4 transition-colors focus-within:border-primary/50">
              <MessageSquareText className="mt-3.5 h-4 w-4 shrink-0 text-subtle" />
              <textarea
                id="transfer-notes"
                rows={3}
                value={notas}
                onChange={(event) => setNotas(event.target.value)}
                placeholder="Contexto interno de la transferencia…"
                className="w-full resize-none bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-faint"
              />
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/10 px-4 py-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p className="text-sm leading-relaxed text-foreground/80">
              Esta operación solo moverá saldo entre cuentas y no afectará tus
              ingresos ni gastos.
            </p>
          </div>
        </div>

        {loadError ? (
          <p role="alert" className="mt-5 text-sm text-red-400">
            {loadError}
          </p>
        ) : null}

        <div className="mt-7 flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {editing ? "Guardando…" : "Registrando…"}
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                {editing
                  ? "Guardar cambios"
                  : programmed
                    ? "Programar transferencia"
                    : "Guardar transferencia"}
              </>
            )}
          </button>
        </div>
      </form>
    </>
  );
}
