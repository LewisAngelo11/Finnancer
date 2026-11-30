"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  BookmarkPlus,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  MessageSquareText,
  PenLine,
  Tag,
  Truck,
  Wallet,
} from "lucide-react";
import { DateInput } from "../ui/date-input";
import { TimeInput } from "../ui/time-input";
import { Select } from "../ui/select";

import { listContacts, type ContactRecord } from "@/lib/services/contacts";
import { listFinancialAccounts, type FinancialAccount } from "@/lib/services/accounts";

import { categoriaFromRecord, type Categoria } from "./category-form-dialog";
import { TransactionScheduleSection } from "./transaction-schedule-section";
import { categoriesOf, listCategories } from "@/lib/services/categories";
import { ApiError } from "@/lib/services/api";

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
  "relative flex items-center gap-3 rounded-xl border border-border bg-overlay px-4 transition-colors focus-within:border-primary/50";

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
    id: "expense-concept",
    label: "Concepto",
    icon: PenLine,
    type: "text",
    required: true,
    placeholder: "Pago de servicio",
    defaultOption: "",
  },
  monto: {
    id: "expense-amount",
    label: "Monto",
    icon: DollarSign,
    type: "text",
    required: true,
    placeholder: "0,00",
    defaultOption: "",
  },
  fecha: {
    id: "expense-date",
    label: "Fecha",
    icon: CalendarDays,
    type: "date",
    required: true,
    defaultOption: "",
  },
  hora: {
    id: "expense-time",
    label: "Hora",
    icon: Clock,
    type: "time",
    required: true,
    defaultOption: "",
  },
  proveedor: {
    id: "expense-supplier",
    label: "Proveedor",
    icon: Truck,
    options: [],
    defaultOption: "",
    placeholder: "Sin proveedor",
  },
  formaPago: {
    id: "expense-payment-method",
    label: "Forma de pago",
    icon: CreditCard,
    options: [],
    defaultOption: "",
    placeholder: "Efectivo",
  },
  categoria: {
    id: "expense-category",
    label: "Categoría",
    icon: Tag,
    required: true,
    options: [],
    defaultOption: "",
    placeholder: "Selecciona una categoría",
  },
  cuenta: {
    id: "expense-account",
    label: "Cuenta",
    icon: Wallet,
    required: true,
    options: [],
    defaultOption: "",
    placeholder: "Banco principal",
  },
};

type CampoInputProps = {
  campo: Campo;
  value?: string;
  onChange?: (value: string) => void;
};

function CampoInput({
  campo,
  value,
  onChange,
}: CampoInputProps) {
  if (campo.options) {
    return (
      <div>
        <label htmlFor={campo.id} className={labelClasses}>
          {campo.label}
          {!campo.required && (
            <span className="normal-case text-faint"> · opcional</span>
          )}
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
          disabled={campo.options.length === 0}
        />
      </div>
    );
  }

  if (campo.type === "date") {
    return (
      <div>
        <label htmlFor={campo.id} className={labelClasses}>
          {campo.label}
        </label>
        <DateInput id={campo.id} required={campo.required} />
      </div>
    );
  }

  if (campo.type === "time") {
    return (
      <div>
        <label htmlFor={campo.id} className={labelClasses}>
          {campo.label}
        </label>
        <TimeInput id={campo.id} required={campo.required} />
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={campo.id} className={labelClasses}>
        {campo.label}
      </label>
      <div className={fieldClasses}>
        <campo.icon className="h-4 w-4 shrink-0 text-subtle" />
        <input
          id={campo.id}
          type={campo.type ?? "text"}
          required={campo.required}
          inputMode={campo.id === "expense-amount" ? "decimal" : undefined}
          placeholder={campo.placeholder}
          className={inputClasses}
        />
      </div>
    </div>
  );
}

export function ExpenseForm({
  onCancel,
  onCreateFrequent,
}: {
  onCancel?: () => void;
  onCreateFrequent?: () => void;
}) {
  const [estado, setEstado] = useState<"Pagado" | "Pendiente">("Pagado");
  const [programmed, setProgrammed] = useState(false);
  const [suppliers, setSupplier] = useState<ContactRecord[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [formaPago, setFormaPago] = useState<FormaPago>("cash");
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [cuentaId, setCuentaId] = useState("");
  const [loadError, setLoadError] = useState("");
  
  const tiposCompatibles = CUENTAS_COMPATIBLES[formaPago];
  
  const cuentasDisponibles = accounts.filter(cuenta =>
    tiposCompatibles.includes(cuenta.type as never)
  );

  // Campos adaptados con los datos traidos de la API
  const camposFormulario: Record<string, Campo> = {
    ...campos,

    fecha: {
      ...campos.fecha,
      label: programmed ? "Próxima ejecución" : "Fecha",
    },

    proveedor: {
      ...campos.proveedor,
      options: suppliers.map(supplier => ({
        value: String(supplier.id),
        label: supplier.name,
      })),
    },
  
    cuenta: {
      ...campos.cuenta,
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

  const fetchAllData = async () => {
    try {
      const contactos = await listContacts();
      const cuentas = await listFinancialAccounts();
      const categorias = await listCategories();
  
      const proveedor = contactos.filter(c => c.kind !== "client");
      setSupplier(proveedor);
      setAccounts(cuentas);
      setCategories(
        categoriesOf(categorias, "expense").map(categoriaFromRecord)
      );

    } catch (error: unknown) {
      setLoadError(
        error instanceof ApiError
          ? error.message
          : "No se pudieron cargar los datos necesarios."
      );
    }
  }
  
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
        Volver a gastos
      </button>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">
            Transacciones
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Nuevo gasto
          </h1>
          <p className="mt-1 text-sm text-subtle">
            Registra un gasto de tu negocio.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateFrequent}
          className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-overlay px-4 py-2 text-sm font-medium text-subtle transition-colors hover:bg-overlay-strong hover:text-foreground sm:self-auto"
        >
          <BookmarkPlus className="h-4 w-4" />
          Agregar frecuente
        </button>
      </div>

      <form
        onSubmit={(event) => event.preventDefault()}
        className="mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="space-y-5">
          <CampoInput campo={camposFormulario.concepto} />

          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            <CampoInput
              campo={camposFormulario.formaPago}
              value={formaPago}
              onChange={(value) => {
                setFormaPago(value as FormaPago);
                setCuentaId("");
              }}
            />
            <CampoInput campo={camposFormulario.monto} />
            <CampoInput campo={camposFormulario.fecha} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            <div className="md:order-last">
              <CampoInput campo={camposFormulario.hora} />
            </div>
            <div className="md:col-span-2">
              <CampoInput campo={camposFormulario.proveedor} />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <CampoInput campo={camposFormulario.categoria} />
            <AnimatePresence initial={false}>
              {estado === "Pagado" ? (
                <motion.div
                  key="cuenta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <CampoInput
                    campo={camposFormulario.cuenta}
                    value={cuentaId}
                    onChange={setCuentaId}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="sin-cuenta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="self-end"
                >
                  <p className="rounded-xl border border-border bg-overlay px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                    Este gasto todavía no ha salido de una cuenta. La cuenta se
                    asignará cuando se registre como pagado.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex w-full flex-col justify-end">
            <span className={labelClasses}>Estado</span>
            <div className="grid max-w-md grid-cols-2 gap-2">
              {(["Pagado", "Pendiente"] as const).map((option) => {
                const Icon = option === "Pagado" ? CheckCircle2 : Clock;
                const active = estado === option;

                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setEstado(option)}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                      active
                        ? "border-transparent bg-primary/10 text-primary ring-1 ring-primary/25"
                        : "border-border bg-overlay text-subtle hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <TransactionScheduleSection
            idPrefix="expense"
            programmed={programmed}
            onProgrammedChange={setProgrammed}
          />

          <div>
            <label htmlFor="expense-notes" className={labelClasses}>
              Descripción / notas{" "}
              <span className="normal-case text-faint">· opcional</span>
            </label>
            <div className="relative flex items-start gap-3 rounded-xl border border-border bg-overlay px-4 transition-colors focus-within:border-primary/50">
              <MessageSquareText className="mt-3.5 h-4 w-4 shrink-0 text-subtle" />
              <textarea
                id="expense-notes"
                rows={3}
                placeholder="Notas adicionales sobre este gasto…"
                className="w-full resize-none bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-faint"
              />
            </div>
          </div>
        </div>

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
            className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
          >
            <Check className="h-4 w-4" />
            {programmed ? "Programar gasto" : "Registrar gasto"}
          </button>
        </div>
      </form>
    </>
  );
}
