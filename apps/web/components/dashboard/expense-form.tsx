"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Euro,
  MessageSquareText,
  PenLine,
  Tag,
  Truck,
  Wallet,
} from "lucide-react";
import { DateInput } from "../ui/date-input";
import { Select } from "../ui/select";

const CATEGORIAS = [
  "Costo de ventas",
  "Nómina",
  "Renta",
  "Servicios",
  "Marketing y publicidad",
  "Software y suscripciones",
  "Honorarios profesionales",
  "Logística y transporte",
  "Comisiones y cargos bancarios",
  "Materiales y suministros",
  "Otros gastos",
];
const CUENTAS = ["Banco principal", "Tarjeta empresarial", "Efectivo"];
const PROVEEDORES = ["Sin proveedor", "Arrendadora Central", "Servicios Digitales MX"];
const FORMAS_DE_PAGO = ["Efectivo", "Transferencia", "Tarjeta", "Cheque", "Otro"];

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
    icon: Euro,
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
  proveedor: {
    id: "expense-supplier",
    label: "Proveedor",
    icon: Truck,
    options: PROVEEDORES.map((proveedor) => ({
      value: proveedor,
      label: proveedor,
    })),
    defaultOption: PROVEEDORES[0],
    placeholder: "Sin proveedor",
  },
  formaPago: {
    id: "expense-payment-method",
    label: "Forma de pago",
    icon: CreditCard,
    options: FORMAS_DE_PAGO.map((forma) => ({ value: forma, label: forma })),
    defaultOption: FORMAS_DE_PAGO[0],
    placeholder: "Efectivo",
  },
  categoria: {
    id: "expense-category",
    label: "Categoría",
    icon: Tag,
    required: true,
    options: CATEGORIAS.map((categoria) => ({
      value: categoria,
      label: categoria,
    })),
    defaultOption: "Costo de ventas",
    placeholder: "Selecciona una categoría",
  },
  cuenta: {
    id: "expense-account",
    label: "Cuenta",
    icon: Wallet,
    required: true,
    options: CUENTAS.map((cuenta) => ({ value: cuenta, label: cuenta })),
    defaultOption: "Banco principal",
    placeholder: "Banco principal",
  },
};

function CampoInput({ campo }: { campo: Campo }) {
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
          defaultValue={campo.defaultOption}
          options={campo.options}
          icon={campo.icon}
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

export function ExpenseForm({ onCancel }: { onCancel?: () => void }) {
  const [estado, setEstado] = useState<"Pagado" | "Pendiente">("Pagado");

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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
          onClick={onCancel}
          className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-overlay px-4 py-2 text-sm font-medium text-subtle transition-colors hover:bg-overlay-strong hover:text-foreground sm:self-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a gastos
        </button>
      </div>

      <form
        onSubmit={(event) => event.preventDefault()}
        className="mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="space-y-5">
          <CampoInput campo={campos.concepto} />

          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            <CampoInput campo={campos.formaPago} />
            <CampoInput campo={campos.monto} />
            <CampoInput campo={campos.fecha} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <CampoInput campo={campos.proveedor} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <CampoInput campo={campos.categoria} />
            <AnimatePresence initial={false}>
              {estado === "Pagado" ? (
                <motion.div
                  key="cuenta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <CampoInput campo={campos.cuenta} />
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
            Registrar gasto
          </button>
        </div>
      </form>
    </>
  );
}
