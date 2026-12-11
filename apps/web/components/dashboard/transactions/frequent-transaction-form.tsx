"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Hash,
  MessageSquareText,
  PenLine,
  Tag,
  Truck,
  User,
  Wallet,
} from "lucide-react";

import { Select } from "../../ui/select";
import { listContacts, type ContactRecord } from "@/lib/services/contacts";
import {
  listFinancialAccounts,
  type FinancialAccount,
} from "@/lib/services/accounts";
import { categoriaFromRecord, type Categoria } from "../category-form-dialog";
import { categoriesOf, listCategories } from "@/lib/services/categories";
import { ApiError } from "@/lib/services/api";

const FORMAS_DE_PAGO = [
  { value: "cash", label: "Efectivo" },
  { value: "bank_transfer", label: "Transferencia bancaria" },
  { value: "debit_card", label: "Tarjeta de débito" },
  { value: "other", label: "Otro" },
] as const;

const CUENTAS_COMPATIBLES = {
  cash: ["cash"],
  bank_transfer: ["bank", "savings"],
  debit_card: ["bank"],
  other: ["cash", "bank", "savings", "other"],
} as const;

type FormaPago = keyof typeof CUENTAS_COMPATIBLES;
export type FrequentTransactionKind = "income" | "expense" | "transfer";

const fieldClasses =
  "relative flex items-center gap-3 rounded-xl border border-border bg-overlay px-4 transition-colors focus-within:border-primary/50";

const inputClasses =
  "w-full bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-faint";

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";

const COPY: Record<
  FrequentTransactionKind,
  {
    backLabel: string;
    title: string;
    subtitle: string;
    namePlaceholder: string;
    conceptPlaceholder: string;
    notesPlaceholder: string;
    submitLabel: string;
  }
> = {
  income: {
    backLabel: "Volver a nuevo ingreso",
    title: "Nueva transacción frecuente",
    subtitle:
      "Guarda un atajo de ingreso para registrar más rápido la próxima vez.",
    namePlaceholder: "Ej. Nómina quincenal",
    conceptPlaceholder: "Pago de Nómina",
    notesPlaceholder: "Notas que se prellenarán al usar este frecuente…",
    submitLabel: "Guardar frecuente",
  },
  expense: {
    backLabel: "Volver a nuevo gasto",
    title: "Nueva transacción frecuente",
    subtitle:
      "Guarda un atajo de gasto para registrar más rápido la próxima vez.",
    namePlaceholder: "Ej. Transporte diario",
    conceptPlaceholder: "Gastos de transporte",
    notesPlaceholder: "Notas que se prellenarán al usar este frecuente…",
    submitLabel: "Guardar frecuente",
  },
  transfer: {
    backLabel: "Volver a transferencia",
    title: "Nueva transacción frecuente",
    subtitle:
      "Guarda un atajo de transferencia para mover fondos más rápido después.",
    namePlaceholder: "Ej. Fondeo operativo",
    conceptPlaceholder: "Traspaso a cuenta operativa",
    notesPlaceholder: "Notas internas que se prellenarán al usar este frecuente…",
    submitLabel: "Guardar frecuente",
  },
};

type FrequentTransactionFormProps = {
  kind: FrequentTransactionKind;
  onCancel?: () => void;
};

export function FrequentTransactionForm({
  kind,
  onCancel,
}: FrequentTransactionFormProps) {
  const copy = COPY[kind];
  const [contacts, setContacts] = useState<ContactRecord[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [formaPago, setFormaPago] = useState<FormaPago>("cash");
  const [cuentaId, setCuentaId] = useState("");
  const [cuentaOrigenId, setCuentaOrigenId] = useState("");
  const [cuentaDestinoId, setCuentaDestinoId] = useState("");
  const [estadoIngreso, setEstadoIngreso] = useState<"Cobrado" | "Pendiente">(
    "Cobrado",
  );
  const [estadoGasto, setEstadoGasto] = useState<"Pagado" | "Pendiente">(
    "Pagado",
  );
  const [estadoTransfer, setEstadoTransfer] = useState<
    "Completada" | "Pendiente"
  >("Completada");
  const [usarMontoPorDefecto, setUsarMontoPorDefecto] = useState(false);
  const [loadError, setLoadError] = useState("");

  const tiposCompatibles = CUENTAS_COMPATIBLES[formaPago];
  const cuentasDisponibles = accounts.filter((cuenta) =>
    tiposCompatibles.includes(cuenta.type as never),
  );

  const contactOptions = useMemo(() => {
    if (kind === "income") {
      return contacts
        .filter((c) => c.kind !== "supplier")
        .map((c) => ({ value: String(c.id), label: c.name }));
    }
    if (kind === "expense") {
      return contacts
        .filter((c) => c.kind !== "client")
        .map((c) => ({ value: String(c.id), label: c.name }));
    }
    return [];
  }, [contacts, kind]);

  const categoryOptions = categories.map((categoria) => ({
    value: String(categoria.id),
    label: categoria.nombre,
  }));

  const accountOptions = cuentasDisponibles.map((cuenta) => ({
    value: cuenta.id,
    label: cuenta.name,
  }));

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

  const muestraCuenta =
    kind === "income"
      ? estadoIngreso === "Cobrado"
      : kind === "expense"
        ? estadoGasto === "Pagado"
        : false;

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [contactos, cuentas, categorias] = await Promise.all([
          kind === "transfer" ? Promise.resolve([]) : listContacts(),
          listFinancialAccounts(),
          kind === "transfer"
            ? Promise.resolve([])
            : listCategories(),
        ]);

        if (!active) return;

        setContacts(contactos);
        setAccounts(cuentas);
        setLoadError("");

        if (kind !== "transfer") {
          setCategories(
            categoriesOf(
              categorias,
              kind === "income" ? "income" : "expense",
            ).map(categoriaFromRecord),
          );
        }

        if (cuentas.length >= 1) {
          setCuentaOrigenId((prev) => prev || cuentas[0].id);
        }
        if (cuentas.length >= 2) {
          setCuentaDestinoId((prev) => prev || cuentas[1].id);
        }
      } catch (error: unknown) {
        if (!active) return;
        setLoadError(
          error instanceof ApiError
            ? error.message
            : "No se pudieron cargar los datos necesarios.",
        );
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [kind]);

  return (
    <>
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-2 text-sm font-medium text-subtle transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {copy.backLabel}
      </button>

      <div className="mt-6">
        <p className="text-sm font-medium uppercase tracking-wider text-subtle">
          Transacciones frecuentes
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          {copy.title}
        </h1>
        <p className="mt-1 text-sm text-subtle">{copy.subtitle}</p>
      </div>

      <form
        onSubmit={(event) => event.preventDefault()}
        className="mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="space-y-5">
          <div>
            <label htmlFor={`${kind}-frequent-name`} className={labelClasses}>
              Nombre del frecuente
            </label>
            <div className={fieldClasses}>
              <BookmarkPlus className="h-4 w-4 shrink-0 text-subtle" />
              <input
                id={`${kind}-frequent-name`}
                type="text"
                required
                placeholder={copy.namePlaceholder}
                className={inputClasses}
              />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-subtle">
              Así lo reconocerás al usarlo. No sustituye el concepto del
              movimiento.
            </p>
          </div>

          <div>
            <label
              htmlFor={`${kind}-frequent-concept`}
              className={labelClasses}
            >
              Concepto
            </label>
            <div className={fieldClasses}>
              <PenLine className="h-4 w-4 shrink-0 text-subtle" />
              <input
                id={`${kind}-frequent-concept`}
                type="text"
                required
                placeholder={copy.conceptPlaceholder}
                className={inputClasses}
              />
            </div>
          </div>

          {kind === "transfer" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${kind}-frequent-origin`}
                  className={labelClasses}
                >
                  Cuenta de origen
                </label>
                <Select
                  id={`${kind}-frequent-origin`}
                  label="Cuenta de origen"
                  required
                  value={cuentaOrigenId}
                  onValueChange={(value) => {
                    setCuentaOrigenId(value);
                    if (value === cuentaDestinoId) setCuentaDestinoId("");
                  }}
                  options={opcionesOrigen}
                  icon={Wallet}
                  disabled={opcionesOrigen.length === 0}
                />
              </div>
              <div>
                <label
                  htmlFor={`${kind}-frequent-destination`}
                  className={labelClasses}
                >
                  Cuenta destino
                </label>
                <Select
                  id={`${kind}-frequent-destination`}
                  label="Cuenta destino"
                  required
                  value={cuentaDestinoId}
                  onValueChange={setCuentaDestinoId}
                  options={opcionesDestino}
                  icon={Wallet}
                  disabled={opcionesDestino.length === 0}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row justify-between gap-5">
              <div className="w-full">
                <label
                  htmlFor={`${kind}-frequent-payment`}
                  className={labelClasses}
                >
                  Forma de pago
                </label>
                <Select
                  id={`${kind}-frequent-payment`}
                  label="Forma de pago"
                  required
                  value={formaPago}
                  onValueChange={(value) => {
                    setFormaPago(value as FormaPago);
                    setCuentaId("");
                  }}
                  options={FORMAS_DE_PAGO.map((forma) => ({
                    value: forma.value,
                    label: forma.label,
                  }))}
                  icon={CreditCard}
                />
              </div>

              <div className="w-full">
                <label
                  htmlFor={`${kind}-frequent-contact`}
                  className={labelClasses}
                >
                  {kind === "income" ? "Cliente" : "Proveedor"}
                  {kind === "expense" ? (
                    <span className="normal-case text-faint"> · opcional</span>
                  ) : null}
                </label>
                <Select
                  id={`${kind}-frequent-contact`}
                  label={kind === "income" ? "Cliente" : "Proveedor"}
                  required={kind === "income"}
                  options={contactOptions}
                  icon={kind === "income" ? User : Truck}
                  disabled={contactOptions.length === 0}
                />
              </div>
            </div>
          )}

          <div className="flex flex-col lg:flex-row justify-between space-y-3 gap-5">
            <button
              type="button"
              role="switch"
              aria-checked={usarMontoPorDefecto}
              onClick={() => setUsarMontoPorDefecto((prev) => !prev)}
              className={`flex w-full lg:w-1/2 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                usarMontoPorDefecto
                  ? "border-primary/25 bg-primary/10"
                  : "border-border bg-overlay hover:border-border"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <DollarSign
                  className={`h-4 w-4 shrink-0 ${
                    usarMontoPorDefecto ? "text-primary" : "text-subtle"
                  }`}
                />
                <span className="min-w-0">
                  <span
                    className={`block text-sm font-medium ${
                      usarMontoPorDefecto ? "text-foreground" : "text-subtle"
                    }`}
                  >
                    Monto por defecto
                  </span>
                  <span className="mt-0.5 block text-xs text-subtle">
                    Si lo activas, este monto se prellenará al usar el frecuente.
                  </span>
                </span>
              </span>
              <span
                aria-hidden
                className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                  usarMontoPorDefecto ? "bg-primary" : "bg-border"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-surface shadow-sm transition-transform ${
                    usarMontoPorDefecto ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </span>
            </button>

            <div className="w-full lg:w-1/2">
              <label
                htmlFor={`${kind}-frequent-amount`}
                className={labelClasses}
              >
                Monto
              </label>
              <div
                className={`${fieldClasses} ${
                  usarMontoPorDefecto ? "" : "opacity-60"
                }`}
              >
                <DollarSign className="h-4 w-4 shrink-0 text-subtle" />
                <input
                  id={`${kind}-frequent-amount`}
                  type="text"
                  required={usarMontoPorDefecto}
                  disabled={!usarMontoPorDefecto}
                  inputMode="decimal"
                  placeholder="0,00"
                  className={`${inputClasses} disabled:cursor-not-allowed ${
                    kind === "transfer" ? "font-semibold tabular-nums" : ""
                  }`}
                />
                {kind === "transfer" ? (
                  <span className="shrink-0 text-xs font-medium text-faint">
                    MXN
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {kind === "income" || kind === "expense" ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${kind}-frequent-category`}
                    className={labelClasses}
                  >
                    Categoría
                  </label>
                  <Select
                    id={`${kind}-frequent-category`}
                    label="Categoría"
                    required
                    options={categoryOptions}
                    icon={Tag}
                    disabled={categoryOptions.length === 0}
                  />
                </div>

                <AnimatePresence initial={false}>
                  {muestraCuenta ? (
                    <motion.div
                      key="cuenta"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <label
                        htmlFor={`${kind}-frequent-account`}
                        className={labelClasses}
                      >
                        Cuenta
                      </label>
                      <Select
                        id={`${kind}-frequent-account`}
                        label="Cuenta"
                        required
                        value={cuentaId}
                        onValueChange={setCuentaId}
                        options={accountOptions}
                        icon={Wallet}
                        disabled={accountOptions.length === 0}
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
                        {kind === "income"
                          ? "Sin cuenta por defecto mientras el frecuente quede en Pendiente."
                          : "Sin cuenta por defecto mientras el frecuente quede en Pendiente."}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div>
              <label
                htmlFor={`${kind}-frequent-reference`}
                className={labelClasses}
              >
                Referencia{" "}
                <span className="normal-case text-faint">· opcional</span>
              </label>
              <div className={`${fieldClasses} w-full lg:w-1/2`}>
                <Hash className="h-4 w-4 shrink-0 text-subtle" />
                <input
                  id={`${kind}-frequent-reference`}
                  type="text"
                  placeholder="Ej. SPEI-000000"
                  className={inputClasses}
                />
              </div>
            </div>
          )}

          <div className="flex w-full flex-col justify-end">
            <span className={labelClasses}>Estado por defecto</span>
            <div className="grid max-w-md grid-cols-2 gap-2">
              {kind === "income"
                ? (["Cobrado", "Pendiente"] as const).map((option) => {
                    const Icon = option === "Cobrado" ? CheckCircle2 : Clock;
                    const active = estadoIngreso === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setEstadoIngreso(option)}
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
                  })
                : null}
              {kind === "expense"
                ? (["Pagado", "Pendiente"] as const).map((option) => {
                    const Icon = option === "Pagado" ? CheckCircle2 : Clock;
                    const active = estadoGasto === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setEstadoGasto(option)}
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
                  })
                : null}
              {kind === "transfer"
                ? (["Completada", "Pendiente"] as const).map((option) => {
                    const Icon = option === "Completada" ? CheckCircle2 : Clock;
                    const active = estadoTransfer === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setEstadoTransfer(option)}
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
                  })
                : null}
            </div>
          </div>
          
          <div>
            <label htmlFor={`${kind}-frequent-notes`} className={labelClasses}>
              Descripción / notas{" "}
              <span className="normal-case text-faint">· opcional</span>
            </label>
            <div className="relative flex items-start gap-3 rounded-xl border border-border bg-overlay px-4 transition-colors focus-within:border-primary/50">
              <MessageSquareText className="mt-3.5 h-4 w-4 shrink-0 text-subtle" />
              <textarea
                id={`${kind}-frequent-notes`}
                rows={3}
                placeholder={copy.notesPlaceholder}
                className="w-full resize-none bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-faint"
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-overlay px-4 py-3 text-xs leading-relaxed text-subtle">
            Al usarlo, solo confirmarás monto y fecha/hora. El resto se
            prellenará desde este frecuente.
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
            className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
          >
            <Check className="h-4 w-4" />
            {copy.submitLabel}
          </button>
        </div>
      </form>
    </>
  );
}
