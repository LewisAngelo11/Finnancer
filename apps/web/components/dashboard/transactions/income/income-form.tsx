"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  BookmarkPlus,
  CalendarDays,
  Check,
  CheckCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Loader2,
  MessageSquareText,
  PenLine,
  Tag,
  User,
  Wallet,
  XCircle,
} from "lucide-react";

import { Select } from "../../../ui/select";
import { DateInput } from "../../../ui/date-input";
import { TimeInput } from "../../../ui/time-input";
import { MoneyInput } from "../../../ui/money-input";

import {
  type TransactionInput,
  type TransactionRecord,
  createTransaction,
  updateTransaction,
} from "@/lib/services/transactions";
import { listContacts, type ContactRecord } from "@/lib/services/contacts";
import { listFinancialAccounts, type FinancialAccount } from "@/lib/services/accounts";

import { categoriaFromRecord, type Categoria } from "../../category-form-dialog";
import { TransactionScheduleSection } from "../transaction-schedule-section";
import { categoriesOf, listCategories } from "@/lib/services/categories";
import { isDateTimeInFuture } from "@/lib/utils/is-date-time-in-future";
import { ApiError } from "@/lib/services/api";
import toast from "react-hot-toast";

const FORMAS_DE_PAGO = [
  { value: "cash", label: "Efectivo" },
  { value: "bank_transfer", label: "Transferencia bancaria" },
  { value: "debit_card", label: "Tarjeta de débito" },
  { value: "other", label: "Otro" },
] as const;

// Alineado a financial_account_type real: bank | cash | savings | other.
// Tarjeta de crédito se pospone hasta validar demanda con usuarios.
const CUENTAS_COMPATIBLES = {
  cash: ["cash"],
  bank_transfer: ["bank", "savings"],
  debit_card: ["bank"],
  other: ["cash", "bank", "savings", "other"],
} as const;

type FormaPago = keyof typeof CUENTAS_COMPATIBLES;

const fieldClasses =
  "relative flex items-center gap-3 rounded-xl border border-border bg-overlay px-4";

const inputClasses =
  "w-full bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-faint";

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";

type Campo = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  type?: string;
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  defaultOption: string;
};

const campos: Record<string, Campo> = {
  concepto: {
    id: "income-concept",
    label: "Concepto",
    icon: PenLine,
    type: "text",
    required: true,
    placeholder: "Venta de producto",
    defaultOption: "",
  },
  monto: {
    id: "income-amount",
    label: "Monto",
    icon: DollarSign,
    type: "text",
    required: true,
    placeholder: "0.00",
    defaultOption: "",
  },
  fecha: {
    id: "income-date",
    label: "Fecha",
    icon: CalendarDays,
    type: "date",
    required: true,
    defaultOption: "",
  },
  hora: {
    id: "income-time",
    label: "Hora",
    icon: Clock,
    type: "time",
    required: true,
    defaultOption: "",
  },
  cliente: {
    id: "income-customer",
    label: "Cliente",
    icon: User,
    required: true,
    options: [],
    defaultOption: "",
    placeholder: "Consumidor final",
  },
  formaPago: {
    id: "income-payment-method",
    label: "Forma de pago",
    icon: CreditCard,
    required: true,
    options: [],
    defaultOption: "",
    placeholder: "Efectivo",
  },
  categoria: {
    id: "income-category",
    label: "Categoría",
    icon: Tag,
    required: true,
    options: [],
    defaultOption: "Ventas",
    placeholder: "Ventas",
  },
  cuenta: {
    id: "income-account",
    label: "Cuenta",
    icon: Wallet,
    required: true,
    options: [],
    defaultOption: "Banco principal",
    placeholder: "Banco principal",
  },
};

type CampoInputProps = {
  campo: Campo;
  value?: string;
  isCollected?: boolean;
  onChange?: (value: string) => void;
};

function splitOccurredAt(occurredAt: string) {
  const [datePart, timePart = ""] = occurredAt.split("T");
  return {
    date: datePart,
    time: timePart.slice(0, 5),
  };
}

function isFormaPago(value: string | null | undefined): value is FormaPago {
  return value === "cash"
    || value === "bank_transfer"
    || value === "debit_card"
    || value === "other";
}

function CampoInput({
  campo,
  value,
  isCollected,
  onChange,
}: CampoInputProps) {
  if (campo.options) {
    return (
      <div>
        <label htmlFor={campo.id} className={labelClasses}>
          {campo.label}
          <AnimatePresence initial={false}>
            {!campo.required ? (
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
            ) : null}
          </AnimatePresence>
        </label>
        <Select
          id={campo.id}
          label={campo.label}
          required={campo.required}
          value={value}
          defaultValue={campo.defaultOption}
          onValueChange={onChange}
          options={campo.options}
          icon={campo.icon}
          disabled={campo.options.length === 0 || isCollected}
        />
      </div>
    );
  }

  if (campo.type === "date") {
    return (
      <div>
        <label htmlFor={campo.id} className={labelClasses}>{campo.label}</label>
        <DateInput
          id={campo.id}
          required={campo.required}
          value={value}
          onValueChange={onChange}
          disabled={isCollected}
        />
      </div>
    );
  }

  if (campo.type === "time") {
    return (
      <div>
        <label htmlFor={campo.id} className={labelClasses}>
          {campo.label}
        </label>
        <TimeInput 
          id={campo.id}
          required={campo.required}
          value={value}
          onValueChange={onChange}
          disabled={isCollected}
        />
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={campo.id} className={labelClasses}>
        {campo.label}
      </label>
      <div className={`${fieldClasses} transition-colors focus-within:border-primary/50`}>
        <campo.icon className="h-4 w-4 shrink-0 text-subtle" />
        <input
          id={campo.id}
          type={campo.type ?? "text"}
          required={campo.required}
          inputMode={campo.id === "expense-amount" ? "decimal" : undefined}
          placeholder={campo.placeholder}
          className={inputClasses}
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
        />
      </div>
    </div>
  );
}

export function IncomeForm({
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

  const [concepto, setConcepto] = useState(transaction?.concept ?? "");
  const [formaPago, setFormaPago] = useState<FormaPago>(
    isFormaPago(transaction?.payment_method) ? transaction.payment_method : "cash",
  );
  const [monto, setMonto] = useState(
    transaction ? String(transaction.amount) : "",
  );
  const [fecha, setFecha] = useState(initialOccurred.date);
  const [hora, setHora] = useState(initialOccurred.time);
  const [estado, setEstado] = useState<"collected" | "pending">(
    transaction?.status === "pending" ? "pending" : "collected",
  );
  const [cuentaId, setCuentaId] = useState(transaction?.to_account_id ?? "");
  const [contactoId, setContactoId] = useState(transaction?.contact_id ?? "");
  const [categoriaId, setCategoriaId] = useState(transaction?.category_id ?? "");
  const [notas, setNotas] = useState(transaction?.notes ?? "");

  const [programmed, setProgrammed] = useState(false);
  const [clients, setClients] = useState<ContactRecord[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);

  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const tiposCompatibles = CUENTAS_COMPATIBLES[formaPago];

  const cuentasDisponibles = accounts.filter(cuenta =>
    tiposCompatibles.includes(cuenta.type as never)
  );

  const isCollected: boolean = transaction?.status === "collected";

  // Campos adaptados con los datos traidos de la API
  const camposFormulario: Record<string, Campo> = {
    ...campos,

    fecha: {
      ...campos.fecha,
      label: programmed ? "Próxima ejecución" : "Fecha",
    },

    cliente: {
      ...campos.cliente,
      options: clients.map(cliente => ({
        value: String(cliente.id),
        label: cliente.name,
      })),
    },

    cuenta: {
      ...campos.cuenta,
      required: estado === "collected",
      options: cuentasDisponibles.map(cuenta => ({
        value: cuenta.id,
        label: cuenta.name,
      }))
    },

    formaPago: {
      ...campos.formaPago,
      options: FORMAS_DE_PAGO.map((forma) => ({
        value: forma.value,
        label: forma.label,
      })),
    },

    categoria: {
      ...campos.categoria,
      options: categories.map(categoria => ({
        value: String(categoria.id),
        label: categoria.nombre,
      })),
    }
  };

  async function handlesubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setLoading(true);
      setLoadError("");

      if (!fecha || !hora) {
        setLoadError("Fecha y hora son requeridos.");
        return;
      }

      const montoSinFormato = monto.replace(/[^\d.]/g, "");
      const accountIdFormat = cuentaId.trim() === "" ? null : cuentaId;
      const contactIdFormat = contactoId.trim() === "" ? null : contactoId;
      const categoryIdFormat = categoriaId.trim() === "" ? null : categoriaId;

      const body: TransactionInput = {
        type: "income",
        concept: concepto,
        payment_method: formaPago,
        amount: Number(montoSinFormato),
        date: fecha,
        time: hora,
        to_account_id: accountIdFormat,
        contact_id: contactIdFormat,
        category_id: categoryIdFormat,
        status: estado,
        notes: notas,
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
        setFormaPago("cash");
        setMonto("");
        setFecha("");
        setHora("");
        setEstado("collected");
        setCuentaId("");
        setContactoId("");
        setCategoriaId("");
        setNotas("");
        setProgrammed(false);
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

  const fetchAllData = async () => {
    try {
      const contactos = await listContacts();
      const cuentas = await listFinancialAccounts();
      const categorias = await listCategories();

      const clientes = contactos.filter(c => c.kind !== "supplier");
      setClients(clientes);
      setAccounts(cuentas);
      setCategories(
        categoriesOf(categorias, "income").map(categoriaFromRecord)
      );

    } catch (error: unknown) {
      setLoadError(
        error instanceof ApiError
          ? error.message
          : "No se pudieron cargar los datos necesarios."
      );
    }
  }

  const isDateFuture = isDateTimeInFuture(fecha, hora);

  useEffect(() => {
    if (isDateFuture && estado !== "pending") {
      setEstado("pending");
    }
  }, [isDateFuture, estado]);
  
  useEffect(() => {
    fetchAllData();
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-2 text-sm font-medium text-subtle transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a ingresos
      </button>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">
            Transacciones
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            {editing ? "Editar ingreso" : "Nuevo ingreso"}
          </h1>
          <p className="mt-1 text-sm text-subtle">
            {editing
              ? "Actualiza los datos de este ingreso."
              : "Registra un ingreso en tu negocio."}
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
        onSubmit={handlesubmit}
        className="mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="space-y-5">
          <CampoInput
            campo={camposFormulario.concepto}
            value={concepto}
            onChange={setConcepto}
          />

          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            <CampoInput
              campo={camposFormulario.formaPago}
              value={formaPago}
              onChange={(value) => {
                setFormaPago(value as FormaPago);
                setCuentaId("");
              }}
              isCollected={isCollected}
            />
            <div>
              <label htmlFor={camposFormulario.monto.id} className={labelClasses}>
                {camposFormulario.monto.label}
              </label>
              <div
                className={[
                  fieldClasses,
                  isCollected
                    ? "cursor-not-allowed border-border opacity-60"
                    : "transition-colors focus-within:border-primary/50",
                ].join(" ")}
              >
                <DollarSign className="h-4 w-4 shrink-0 text-subtle" />
                <MoneyInput
                  id={camposFormulario.monto.id}
                  required={camposFormulario.monto.required}
                  value={monto}
                  onChange={setMonto}
                  placeholder={camposFormulario.monto.placeholder}
                  className={`${inputClasses} tabular-nums`}
                  disabled={isCollected}
                />
              </div>
            </div>
            <CampoInput
              campo={camposFormulario.fecha}
              value={fecha}
              onChange={setFecha}
              isCollected={isCollected}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            <div className="md:order-last">
              <CampoInput
                campo={camposFormulario.hora}
                value={hora}
                onChange={setHora}
                isCollected={isCollected}
              />
            </div>
            <div className="md:col-span-2">
              <CampoInput
                campo={camposFormulario.cliente}
                value={contactoId}
                onChange={setContactoId}
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <CampoInput
              campo={camposFormulario.categoria}
              value={categoriaId}
              onChange={setCategoriaId}
            />
            <CampoInput
              campo={camposFormulario.cuenta}
              value={cuentaId}
              onChange={setCuentaId}
              isCollected={isCollected}
            />
          </div>

          <div className="flex w-full flex-col justify-end">
            <span className={labelClasses}>Estado</span>
            <div className="grid max-w-md grid-cols-2 gap-2">
              {(["collected", "pending"] as const).map((option) => {
                const Icon = option === "collected" ? CheckCircle2 : Clock;
                const active = estado === option;
                const disabled =
                  (option === "pending" && isCollected)
                  || (option === "collected" && isDateFuture);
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
                    {option === "collected" ? "Cobrado" : "Pendiente"}
                  </button>
                );
              })}
            </div>
          </div>

          {!editing ? (
            <TransactionScheduleSection
              idPrefix="income"
              programmed={programmed}
              onProgrammedChange={setProgrammed}
            />
          ) : null}

          <div>
            <label htmlFor="income-notes" className={labelClasses}>
              Descripción / notas{" "}
              <span className="normal-case text-faint">· opcional</span>
            </label>
            <div className="relative flex items-start gap-3 rounded-xl border border-border bg-overlay px-4 transition-colors focus-within:border-primary/50">
              <MessageSquareText className="mt-3.5 h-4 w-4 shrink-0 text-subtle" />
              <textarea
                id="income-notes"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={3}
                placeholder="Notas adicionales sobre este ingreso…"
                className="w-full resize-none bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-faint"
              />
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end sm:items-center">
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
                    ? "Programar ingreso"
                    : "Registrar ingreso"}
              </>
            )}
          </button>
        </div>
      </form>
    </>
  );
}