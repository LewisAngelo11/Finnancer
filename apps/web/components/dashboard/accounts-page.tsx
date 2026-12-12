"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  Archive,
  Banknote,
  Building2,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  Landmark,
  Loader2,
  Pencil,
  Plus,
  Scale,
  Wallet,
  X,
} from "lucide-react";
import React, { SetStateAction, useEffect, useId, useState } from "react";

import { DateInput } from "@/components/ui/date-input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountDetail } from "@/components/dashboard/account-detail";
import { RowActionsMenu } from "@/components/dashboard/row-actions-menu";
import { GsapZoomModalShell } from "@/components/dashboard/gsap-zoom-modal-shell";
import {
  modalOriginFromElement,
  type ModalOrigin,
} from "@/components/auth-modal-shell";
import {
  createFinancialAccount,
  listFinancialAccounts,
  updateFinancialAccount,
  type AccountType,
  type FinancialAccount,
} from "@/lib/services/accounts";

type AccountDialogMode = "crear" | "editar";
type ConnectionStatus = "manual" | "connected" | "attention";
type ReconciliationStatus = "reconciled" | "pending" | "none" | "not_applicable";

// Mock data
const accountTypeLabels: Record<AccountType, string> = {
  bank: "Cuenta bancaria",
  cash: "Efectivo / Caja",
  savings: "Cuenta de ahorro",
  other: "Otra",
};

const currencyFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2,
});

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";
const inputClasses =
  "w-full rounded-xl border border-border bg-overlay px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus:border-primary/50";

function ConnectionBadge({ status }: { status: ConnectionStatus }) {
  const config = {
    connected: {
      label: "Conectada",
      icon: CheckCircle2,
      classes: "bg-primary/10 text-primary ring-primary/25",
    },
    manual: {
      label: "Manual",
      icon: Pencil,
      classes: "bg-overlay-strong text-muted-foreground ring-border",
    },
    attention: {
      label: "Requiere atención",
      icon: AlertCircle,
      classes: "bg-amber-500/10 text-amber-400 ring-amber-500/25",
    },
  }[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ${config.classes}`}
    >
      <config.icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}

function ReconciliationBadge({
  account,
}: {
  account: {
    reconciliationStatus?: ReconciliationStatus;
    reconciledUntil?: string;
  };
}) {
  const status = account.reconciliationStatus ?? "none";
  const config = {
    reconciled: {
      label: account.reconciledUntil
        ? `Conciliada al ${account.reconciledUntil}`
        : "Conciliada",
      icon: CheckCircle2,
      classes: "text-primary",
    },
    pending: {
      label: "Conciliación pendiente",
      icon: AlertCircle,
      classes: "text-amber-400",
    },
    none: {
      label: "Sin conciliación",
      icon: Scale,
      classes: "text-muted-foreground",
    },
    not_applicable: {
      label: "No requiere conciliación bancaria",
      icon: Check,
      classes: "text-subtle",
    },
  }[status];

  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] ${config.classes}`}>
      <config.icon className="h-3.5 w-3.5 shrink-0" />
      {config.label}
    </span>
  );
}

function AccountsTable({
  accounts: accountRows,
  onView,
  onEdit,
}: {
  accounts: FinancialAccount[];
  onView: (account: FinancialAccount, trigger: HTMLElement) => void;
  onEdit: (account: FinancialAccount, trigger: HTMLElement) => void;
}) {
  const reduceMotion = useReducedMotion();
  const fade = { duration: reduceMotion ? 0 : 0.22, ease: "easeOut" as const };
  const itemsPerPage = 5;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(accountRows.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAccounts = accountRows.slice(startIndex, endIndex);

  useEffect(() => {
    if (totalPages === 0) {
      setCurrentPage(1);
      return;
    }
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="min-h-91 max-w-full overflow-x-auto">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={fade}
          className="w-fit min-w-full"
        >
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[10px] font-medium uppercase tracking-wide text-faint">
                <th className="px-5 py-3.5 font-medium">Cuenta</th>
                <th className="px-5 py-3.5 font-medium">Tipo y terminación</th>
                <th className="px-5 py-3.5 text-right font-medium">Saldo actual</th>
                <th className="px-5 py-3.5 font-medium">Conexión</th>
                <th className="px-5 py-3.5 font-medium">Conciliación</th>
                <th className="px-5 py-3.5">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginatedAccounts.map((account, index) => {
                const Icon = account.type === "cash" ? Banknote : Landmark;
                const formattedBalance = new Intl.NumberFormat("es-MX", {
                  style: "currency",
                  currency: account.currency === "USD" ? "USD" : "MXN",
                  minimumFractionDigits: 2,
                }).format(
                  Number.isFinite(account.current_balance)
                    ? account.current_balance
                    : 0,
                );

                return (
                  <tr
                    key={account.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Ver cuenta ${account.name}`}
                    onClick={(event) => onView(account, event.currentTarget)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onView(account, event.currentTarget);
                      }
                    }}
                    className="cursor-pointer transition-colors hover:bg-overlay-soft"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="whitespace-nowrap font-semibold text-foreground">
                            {account.name}
                          </p>
                          <p className="mt-0.5 whitespace-nowrap text-[10px] text-subtle">
                            {account.institution ?? "Fondos en efectivo"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      <p className="whitespace-nowrap">
                        {accountTypeLabels[account.type]}
                      </p>
                      <p className="mt-0.5 whitespace-nowrap text-[10px] text-subtle">
                        {account.last_four
                          ? `•••• ${account.last_four}`
                          : "Sin terminación"}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <p className="font-display text-sm font-bold text-foreground">
                        {formattedBalance}
                      </p>
                      <p className="mt-0.5 text-[10px] text-subtle">
                        {account.currency}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">Manual</td>
                    <td className="whitespace-nowrap px-5 py-4">Pendiente</td>
                    <td
                      className="z-10 px-3 py-4"
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      <RowActionsMenu
                        buttonLabel={`Acciones de ${account.name}`}
                        opensUp={
                          index > 0 || paginatedAccounts.length - 1 === index
                        }
                        actions={[
                          {
                            label: "Ver cuenta",
                            icon: Wallet,
                            onSelect: (trigger) => onView(account, trigger),
                          },
                          {
                            label: "Editar",
                            icon: Pencil,
                            onSelect: (trigger) => onEdit(account, trigger),
                          },
                          { label: "Conciliar", icon: Scale },
                          { label: "Archivar", icon: Archive, danger: true },
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </motion.div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Mostrando {accountRows.length > 0 ? startIndex + 1 : "0"}–
          {endIndex <= accountRows.length
            ? `${endIndex}`
            : `${accountRows.length}`}{" "}
          de {accountRows.length}{" "}
          {accountRows.length === 1 ? "cuenta" : "cuentas"}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage === 1 || totalPages === 0}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            aria-label="Página anterior"
            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentPage(index + 1)}
              className={`${
                currentPage === index + 1
                  ? "border-muted bg-overlay-strong text-muted-foreground/80"
                  : "border-border bg-white text-muted-foreground"
              } grid h-8 w-8 place-items-center rounded-lg border text-sm font-medium`}
            >
              {index + 1}
            </button>
          ))}
          <button
            type="button"
            disabled={currentPage >= totalPages || totalPages === 0}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            aria-label="Página siguiente"
            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function AccountsTableSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando cuentas"
      className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="min-h-91 max-w-full overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[10px] font-medium uppercase tracking-wide text-faint">
              <th className="px-5 py-3.5 font-medium">Cuenta</th>
              <th className="px-5 py-3.5 font-medium">Tipo y terminación</th>
              <th className="px-5 py-3.5 text-right font-medium">Saldo actual</th>
              <th className="px-5 py-3.5 font-medium">Conexión</th>
              <th className="px-5 py-3.5 font-medium">Conciliación</th>
              <th className="sticky right-0">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Array.from({ length: 5 }, (_, index) => (
              <tr key={index}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Skeleton width={36} height={36} radius={12} />
                    <div className="space-y-2">
                      <Skeleton width={140} height={14} />
                      <Skeleton width={88} height={10} />
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="space-y-2">
                    <Skeleton width={112} height={14} />
                    <Skeleton width={72} height={10} />
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col items-end gap-2">
                    <Skeleton width={96} height={16} />
                    <Skeleton width={36} height={10} />
                  </div>
                </td>
                <td className="px-5 py-4">
                  <Skeleton width={72} height={24} radius={999} />
                </td>
                <td className="px-5 py-4">
                  <Skeleton width={88} height={14} />
                </td>
                <td className="px-3 py-4">
                  <Skeleton width={36} height={36} radius={8} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton width={148} height={12} radius={6} />
        <div className="flex items-center gap-1">
          <Skeleton width={32} height={32} radius={8} />
          <Skeleton width={32} height={32} radius={8} />
          <Skeleton width={32} height={32} radius={8} />
        </div>
      </div>
    </div>
  );
}

function EmptyAccounts({
  onAdd,
}: {
  onAdd: (trigger: HTMLElement) => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Wallet className="h-6 w-6" />
      </span>
      <h2 className="mt-5 font-display text-xl font-semibold">No tienes cuentas registradas</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">
        Agrega tu primera cuenta para comenzar a organizar tus movimientos y saldos.
      </p>
      <button
        type="button"
        onClick={(event) => onAdd(event.currentTarget)}
        className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover"
      >
        <Plus className="h-4 w-4" />
        Agregar cuenta
      </button>
    </div>
  );
}

const accountDialogCopy: Record<
  AccountDialogMode,
  { title: string; subtitle: string }
> = {
  crear: {
    title: "Agregar cuenta",
    subtitle: "Registra dónde administras tu dinero.",
  },
  editar: {
    title: "Editar cuenta",
    subtitle: "Actualiza los datos de esta cuenta.",
  },
};

function formatStoredBalance(amount: number) {
  return new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function AddAccountDialog({
  open,
  mode,
  account,
  origin,
  setAccounts,
  onClose,
}: {
  open: boolean;
  mode: AccountDialogMode;
  account: FinancialAccount | null;
  origin: ModalOrigin | null;
  setAccounts: React.Dispatch<SetStateAction<FinancialAccount[]>>;
  onClose: () => void;
}) {
  const titleId = useId();
  const editing = mode === "editar";
  const [accountName, setAccountName] = useState(account?.name ?? "");
  const [institution, setInstitution] = useState(account?.institution ?? "");
  const [accountType, setAccountType] = useState<AccountType>(account?.type ?? "bank");
  const [balanceText, setBalanceText] = useState(
    account ? formatStoredBalance(Number(account.opening_balance)) : "",
  );
  const [balance, setBalance] = useState<number | null>(
    account ? Number(account.opening_balance) : null,
  );
  const [lastFour, setLastFour] = useState<string | null>(account?.last_four ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showsLastFour = accountType === "bank" || accountType === "savings";

  useEffect(() => {
    setAccountName(account?.name ?? "");
    setInstitution(account?.institution ?? "");
    setAccountType(account?.type ?? "bank");
    setBalanceText(
      account ? formatStoredBalance(Number(account.opening_balance)) : "",
    );
    setBalance(account ? Number(account.opening_balance) : null);
    setLastFour(account?.last_four ?? null);
    setError(null);
  }, [account, mode, open]);

  const formatBalance = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 14);
    if (!digits) return { text: "", value: null };

    const cents = Number(digits);
    const value = cents / 100;

    return {
      text: new Intl.NumberFormat("es-MX", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value),
      value,
    };
  };

  function closeForm() {
    if (saving) return;
    onClose();
  }

  const handleSumbit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const formData = new FormData(event.currentTarget);
    const balanceDate = formData.get("account-balance-date");
    const accountInput = {
      name: accountName,
      institution: accountType === "cash" ? "" : institution,
      last_four: showsLastFour && lastFour ? lastFour : null,
      opening_balance: balance,
      opening_balance_date: balanceDate,
    };

    setSaving(true);
    setError(null);

    try {
      if (account && editing) {
        await updateFinancialAccount({ id: account.id, ...accountInput });
      } else {
        await createFinancialAccount({
          ...accountInput,
          type: accountType,
          currency: "MXN",
        });
      }

      const financialAccounts = await listFinancialAccounts();
      setAccounts(financialAccounts);
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "No se pudo guardar la cuenta.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <GsapZoomModalShell
      open={open}
      onClose={closeForm}
      origin={origin}
      labelledBy={titleId}
      showCloseButton={false}
      panelClassName="relative h-dvh w-full sm:h-auto sm:max-w-2xl"
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface px-5 py-5 sm:rounded-t-3xl sm:px-7">
        <div>
          <h2 id={titleId} className="font-display text-xl font-bold">
            {accountDialogCopy[mode].title}
          </h2>
          <p className="mt-1 text-sm text-subtle">
            {accountDialogCopy[mode].subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={closeForm}
          disabled={saving}
          aria-label="Cerrar"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border text-subtle transition-colors hover:bg-overlay hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSumbit} className="p-5 sm:p-7">
        <div className="space-y-5">
          <div>
            <label htmlFor="account-name" className={labelClasses}>
              Nombre de la cuenta
            </label>
            <input
              id="account-name"
              required
              placeholder="Nombre de la cuenta"
              maxLength={80}
              className={inputClasses}
              value={accountName}
              onChange={(event) => setAccountName(event.target.value)}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="account-institution" className={labelClasses}>
                Banco / institución
              </label>
              <input
                id="account-institution"
                placeholder="Nombre del banco"
                maxLength={80}
                disabled={accountType === "cash"}
                className={`${inputClasses} disabled:cursor-not-allowed disabled:opacity-60`}
                value={accountType === "cash" ? "" : institution}
                onChange={(event) => setInstitution(event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="account-type" className={labelClasses}>
                Tipo de cuenta
              </label>
              <Select
                id="account-type"
                label="Tipo de cuenta"
                defaultValue={accountType}
                disabled={editing}
                onValueChange={(value) => {
                  const nextType = value as AccountType;
                  setAccountType(nextType);
                  if (nextType === "cash") setInstitution("");
                }}
                options={Object.entries(accountTypeLabels).map(([value, label]) => ({
                  value,
                  label,
                }))}
                icon={CreditCard}
              />
              {editing && (
                <p className="mt-2 text-xs leading-relaxed text-subtle">
                  El tipo de cuenta no se puede cambiar.
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="account-currency" className={labelClasses}>
                Moneda
              </label>
              <Select
                id="account-currency"
                label="Moneda"
                defaultValue={account?.currency ?? "MXN"}
                disabled={editing}
                options={[
                  { value: "MXN", label: "MXN · Peso mexicano" },
                ]}
                icon={CircleDollarSign}
              />
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {showsLastFour ? (
                <motion.div
                  key="last-four"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                >
                  <label htmlFor="account-last-four" className={labelClasses}>
                    Últimos 4 dígitos{" "}
                    <span className="normal-case text-faint">· opcional</span>
                  </label>
                  <input
                    id="account-last-four"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="0000"
                    className={inputClasses}
                    value={lastFour ?? ""}
                    onChange={(event) => {
                      const numericValue = event.target.value.replace(/[^0-9]/g, "");
                      setLastFour(numericValue);
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="no-last-four"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hidden sm:block"
                />
              )}
            </AnimatePresence>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="account-opening-balance" className={labelClasses}>
                Saldo al comenzar en Finnancer
              </label>
              <input
                id="account-opening-balance"
                required
                inputMode="decimal"
                placeholder="$0.00"
                className={inputClasses}
                value={balanceText}
                onChange={(event) => {
                  const next = formatBalance(event.target.value);
                  setBalanceText(next.text);
                  setBalance(next.value);
                }}
              />
              <p className="mt-2 text-xs leading-relaxed text-subtle">
                Ingresa el saldo que tenía esta cuenta cuando comenzaste a
                registrarla en Finnancer.
              </p>
            </div>
            <div>
              <label htmlFor="account-balance-date" className={labelClasses}>
                Fecha del saldo
              </label>
              <DateInput
                id="account-balance-date"
                required
                openDown
                defaultValue={account?.opening_balance_date}
              />
              <p className="mt-2 text-xs leading-relaxed text-subtle">
                Finnancer comenzará a calcular los movimientos de esta cuenta a
                partir de esta fecha.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-5 text-sm text-red-400">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeForm}
            disabled={saving}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                {editing ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {editing ? "Guardar cambios" : "Agregar cuenta"}
              </>
            )}
          </button>
        </div>
      </form>
    </GsapZoomModalShell>
  );
}

export function AccountsPage() {
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<AccountDialogMode>("crear");
  const [accountTarget, setAccountTarget] = useState<FinancialAccount | null>(null);
  const [accountOrigin, setAccountOrigin] = useState<ModalOrigin | null>(null);
  const [viewingAccountId, setViewingAccountId] = useState<string | null>(null);
  const [formSession, setFormSession] = useState(0);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  const getFinancialAccounts = async () => {
    try {
      const financialAccounts = await listFinancialAccounts();
      setAccounts(financialAccounts);
    } catch (error) {

    } finally {
      setLoadingAccounts(false);
    }
  }

  useEffect(() => {
    getFinancialAccounts();
  },[]);

  const totalBalance = accounts.reduce((total, account) => {
    return total + (Number.isFinite(account.current_balance) ? account.current_balance : 0);
  }, 0);
  const viewingAccount =
    accounts.find((account) => account.id === viewingAccountId) ?? null;

  const openAccountDialog = (
    mode: AccountDialogMode,
    account: FinancialAccount | null,
    trigger?: HTMLElement | null,
  ) => {
    setAccountMode(mode);
    setAccountTarget(account);
    setAccountOrigin(trigger ? modalOriginFromElement(trigger) : null);
    setFormSession((session) => session + 1);
    setAccountOpen(true);
  };

  const closeAccountDialog = () => {
    setAccountOpen(false);
  };

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {viewingAccount ? (
          <motion.div
            key="detalle"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <AccountDetail
              account={viewingAccount}
              onBack={() => setViewingAccountId(null)}
              onEdit={(trigger) =>
                openAccountDialog("editar", viewingAccount, trigger)
              }
            />
          </motion.div>
        ) : (
          <motion.div
            key="lista"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-wider text-subtle">Cuentas</p>
                <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Mis cuentas</h1>
                <p className="mt-1 max-w-2xl text-sm text-subtle">
                  Administra tus cuentas bancarias, efectivo y otros fondos desde un solo lugar.
                </p>
              </div>
              <button
                type="button"
                onClick={(event) => openAccountDialog("crear", null, event.currentTarget)}
                className="btn-glow inline-flex items-center justify-center gap-2 self-start rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover sm:self-auto"
              >
                <Plus className="h-4 w-4" />
                Agregar cuenta
              </button>
            </div>

            <section className="mt-8 grid overflow-hidden rounded-2xl border border-border bg-overlay-soft sm:grid-cols-3">
              <div className="p-5 sm:p-6">
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CircleDollarSign className="h-4 w-4 text-primary" />
                  Saldo total
                </p>
                <AnimatePresence mode="wait" initial={false}>
                  {loadingAccounts ? (
                    <motion.div
                      key="balance-loading"
                      role="status"
                      aria-label="Cargando saldo total"
                      className="mt-2 space-y-2"
                      exit={{ opacity: 0, y: -2 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                    >
                      <Skeleton width={148} height={32} radius={8} />
                      <Skeleton width={168} height={12} radius={6} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="balance-loaded"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    >
                      <p className="mt-2 font-display text-2xl font-bold tracking-tight">
                        {currencyFormatter.format(totalBalance)}
                      </p>
                      <p className="mt-1 text-xs text-subtle">MXN entre todas tus cuentas</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="border-t border-border p-5 sm:border-l sm:border-t-0 sm:p-6">
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="h-4 w-4 text-primary" />
                  Cuentas activas
                </p>
                <AnimatePresence mode="wait" initial={false}>
                  {loadingAccounts ? (
                    <motion.div
                      key="active-accounts-loading"
                      role="status"
                      aria-label="Cargando cuentas activas"
                      className="mt-2 space-y-2"
                      exit={{ opacity: 0, y: -2 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                    >
                      <Skeleton width={48} height={32} radius={8} />
                      <Skeleton width={132} height={12} radius={6} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="active-accounts-loaded"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    >
                      <p className="mt-2 font-display text-2xl font-bold tracking-tight">{accounts.length}</p>
                      <p className="mt-1 text-xs text-subtle">0 bancarias · 0 efectivo</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="border-t border-border p-5 sm:border-l sm:border-t-0 sm:p-6">
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarCheck2 className="h-4 w-4 text-primary" />
                  Última conciliación
                </p>
                <p className="mt-2 font-display text-2xl font-bold tracking-tight">Sin conciliaciones</p>
                <p className="mt-1 text-xs text-subtle">Sin institución</p>
              </div>
            </section>

            <section className="mt-8">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold">Tus cuentas</h2>
                  <p className="mt-0.5 text-sm text-subtle">Consulta saldos y el estado de cada cuenta.</p>
                </div>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {loadingAccounts ? (
                  <motion.div
                    key="accounts-table-loading"
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                  >
                    <AccountsTableSkeleton />
                  </motion.div>
                ) : accounts.length > 0 ? (
                  <motion.div
                    key="accounts-table-loaded"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <AccountsTable
                      accounts={accounts}
                      onView={(account) => setViewingAccountId(account.id)}
                      onEdit={(account, trigger) =>
                        openAccountDialog("editar", account, trigger)
                      }
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="accounts-table-empty"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <EmptyAccounts
                      onAdd={(trigger) =>
                        openAccountDialog("crear", null, trigger)
                      }
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <AddAccountDialog
        key={formSession}
        open={accountOpen}
        mode={accountMode}
        account={accountTarget}
        origin={accountOrigin}
        setAccounts={setAccounts}
        onClose={closeAccountDialog}
      />
    </>
  );
}
