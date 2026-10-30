"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  Archive,
  Banknote,
  Building2,
  CalendarCheck2,
  Check,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  Landmark,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Scale,
  Wallet,
  X,
} from "lucide-react";
import React, { SetStateAction, useEffect, useRef, useState } from "react";

import { DateInput } from "@/components/ui/date-input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { createPortal } from "react-dom";
import { AccountDetail } from "@/components/dashboard/account-detail";
import {
  createFinancialAccount,
  listFinancialAccounts,
  updateFinancialAccount,
  type AccountType,
  type FinancialAccount,
} from "@/lib/services/accounts";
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

function AccountMenu({
  accountName,
  opensUp = false,
  open,
  onOpenChange,
  onView,
  onEdit,
}: {
  accountName: string;
  opensUp?: boolean;
  open?: boolean;
  onOpenChange: (open: boolean) => void;
  onView: () => void;
  onEdit: () => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  const [position, setPosition] = useState({
    top: 0,
    bottom: 0,
    right: 0,
  });

  const updatePosition = () => {
    const rect = buttonRef.current?.getBoundingClientRect();

    if (!rect) return;

    setPosition({
      top: rect.top,
      bottom: window.innerHeight - rect.bottom,
      right: window.innerWidth - rect.right,
    });
  };

  useEffect(() => {
    const element = document.getElementById("app-portal-root");

    setPortalRoot(element);
  }, []);

  useEffect(() => {
    if (!open) return;

    updatePosition();

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (
        !buttonRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        onOpenChange(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
        buttonRef.current?.focus();
      }
    }

    function handleScroll() {
      onOpenChange(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open, opensUp]);

  const actions = [
    { label: "Ver cuenta", icon: Wallet, onSelect: onView },
    { label: "Editar", icon: Pencil, onSelect: onEdit },
    { label: "Conciliar", icon: Scale },
    { label: "Archivar", icon: Archive, danger: true },
  ];

  return (
    <>
      <button
        type="button"
        ref={buttonRef}
        aria-label={`Acciones de ${accountName}`}
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className="grid h-9 w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-overlay hover:text-foreground"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {portalRoot && createPortal(
        <div
          ref={menuRef}
            className="pointer-events-none fixed z-50 w-44"
            style={{
              top: opensUp ? undefined : position.top,
              bottom: opensUp ? position.bottom : undefined,
              right: position.right,
            }}
        >
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{
                    opacity: 0,
                    scale: 0.50,
                    y: opensUp ? -8 : 8
                  }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0
                }}
                exit={{
                  opacity: 0,
                  scale: 0.50,
                  y: opensUp ? -8 : 8
                }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 30,
                }}
                style={{
                  transformOrigin: opensUp
                    ? "bottom right"
                    : "top right",
                }}
                className="pointer-events-auto rounded-xl border border-border bg-surface p-1.5 shadow-2xl"
              >
                {actions.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      action.onSelect?.();
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-overlay ${
                      action.danger
                        ? "text-red-400"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <action.icon className="h-4 w-4" />
                    {action.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>,
        portalRoot
      )}
    </>
  );
}

function AccountsTable({
  accounts: accountRows,
  onView,
  onEdit,
}: {
  accounts: FinancialAccount[];
  onView: (account: FinancialAccount) => void;
  onEdit: (account: FinancialAccount) => void;
}) {
  const [openDropDownId, setOpenDropDownId] = useState<string | null>(null);

  return (
    <div className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="max-w-full overflow-x-auto">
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
            {accountRows.map((account, index) => {
              const Icon = account.type === "cash" ? Banknote : Landmark;
              const formattedBalance = new Intl.NumberFormat("es-MX", {
                style: "currency",
                currency: account.currency === "USD" ? "USD" : "MXN",
                minimumFractionDigits: 2,
              }).format(Number.isFinite(account.current_balance) ? account.current_balance : 0);

              return (
                <tr key={account.id} className="transition-colors hover:bg-overlay-soft">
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
                    <p className="whitespace-nowrap">{accountTypeLabels[account.type]}</p>
                    <p className="mt-0.5 whitespace-nowrap text-[10px] text-subtle">
                      {account.last_four ? `•••• ${account.last_four}` : "Sin terminación"}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <p className="font-display text-sm font-bold text-foreground">
                      {formattedBalance}
                    </p>
                    <p className="mt-0.5 text-[10px] text-subtle">{account.currency}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    {/* <ConnectionBadge status={account.connectionStatus} /> */}
                    Manual
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    {/* <ReconciliationBadge account={account} /> */}
                    Pendiente
                  </td>
                  <td className="z-10 px-3 py-4">
                    <AccountMenu
                      accountName={account.name}
                      opensUp={index > 0 || accountRows.length - 1 === index}
                      open={openDropDownId === account.id}
                      onOpenChange={(isOpen) => {
                        setOpenDropDownId(isOpen ? account.id : null);
                      }}
                      onView={() => onView(account)}
                      onEdit={() => onEdit(account)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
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
      <div className="max-w-full overflow-x-auto">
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
            {Array.from({ length: 3 }, (_, index) => (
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
    </div>
  );
}

function EmptyAccounts({ onAdd }: { onAdd: () => void }) {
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
        onClick={onAdd}
        className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover"
      >
        <Plus className="h-4 w-4" />
        Agregar cuenta
      </button>
    </div>
  );
}

function formatStoredBalance(amount: number) {
  return new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function AddAccountDialog({
  open,
  account,
  setAccounts,
  onClose,
}: {
  open: boolean;
  account: FinancialAccount | null;
  setAccounts: React.Dispatch<SetStateAction<FinancialAccount[]>>;
  onClose: () => void;
}) {
  const editing = account !== null;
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
      if (account) {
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
  }

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-60 flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Cerrar formulario"
            onClick={onClose}
            className="absolute inset-0 bg-background/75 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-account-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative max-h-full w-full overflow-y-auto sm:rounded-3xl border border-border bg-surface shadow-2xl sm:max-w-2xl"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface px-5 py-5 sm:px-7">
              <div>
                <h2 id="add-account-title" className="font-display text-xl font-bold">
                  {editing ? "Editar cuenta" : "Agregar cuenta"}
                </h2>
                <p className="mt-1 text-sm text-subtle">
                  {editing
                    ? "Actualiza los datos de esta cuenta."
                    : "Registra dónde administras tu dinero."}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border text-subtle transition-colors hover:bg-overlay hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSumbit}
              className="p-5 sm:p-7"
            >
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
                      defaultValue="MXN"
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
                          Últimos 4 dígitos <span className="normal-case text-faint">· opcional</span>
                        </label>
                        <input
                          id="account-last-four"
                          inputMode="numeric"
                          maxLength={4}
                          placeholder="0000"
                          className={inputClasses}
                          value={lastFour ?? ""}
                          onChange={(event) => {
                            const numericValue = event.target.value.replace(/[^0-9]/g, '');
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
                      Ingresa el saldo que tenía esta cuenta cuando comenzaste a registrarla en Finnancer.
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
                      Finnancer comenzará a calcular los movimientos de esta cuenta a partir de esta fecha.
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <p role="alert" className="mt-5 text-sm text-red-400">{error}</p>
              )}

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground"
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AccountsPage() {
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [editingAccount, setEditingAccount] = useState<FinancialAccount | null>(null);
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
  const viewingAccount = accounts.find((account) => account.id === viewingAccountId) ?? null;

  const openEditor = (account: FinancialAccount | null) => {
    setShowAddAccount(account === null);
    setEditingAccount(account);
    setFormSession((session) => session + 1);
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
              onEdit={() => openEditor(viewingAccount)}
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
                onClick={() => {
                  setEditingAccount(null);
                  setFormSession((session) => session + 1);
                  setShowAddAccount(true);
                }}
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
                      onEdit={(account) => openEditor(account)}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="accounts-table-empty"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <EmptyAccounts onAdd={() => {
                      setEditingAccount(null);
                      setFormSession((session) => session + 1);
                      setShowAddAccount(true);
                    }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <AddAccountDialog
        key={formSession}
        open={showAddAccount || editingAccount !== null}
        account={editingAccount}
        setAccounts={setAccounts}
        onClose={() => {
          setShowAddAccount(false);
          setEditingAccount(null);
        }}
      />
    </>
  );
}
