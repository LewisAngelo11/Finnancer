"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock,
  Landmark,
  Pencil,
} from "lucide-react";

import { BalanceEvolutionChart } from "@/components/dashboard/balance-evolution-chart";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getTransactionsFromAccount,
  type AccountType,
  type FinancialAccount,
  type TransactionView,
} from "@/lib/services/accounts";
import { formatDateTime } from "@/lib/utils/format-date";

const accountTypeLabels: Record<AccountType, string> = {
  bank: "Cuenta bancaria",
  cash: "Efectivo / Caja",
  savings: "Cuenta de ahorro",
  other: "Otra",
};

const TYPE_LABEL: Record<string, string> = {
  income: "Ingreso",
  expense: "Gasto",
  transfer: "Transferencia",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  paid: "Pagado",
  collected: "Cobrado",
  completed: "Completada",
  cancelled: "Cancelada",
};

const registrationDateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Mexico_City",
});

function finiteAmount(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function finiteCount(value: unknown) {
  const count = finiteAmount(value);
  return count > 0 ? Math.trunc(count) : 0;
}

function formatMoney(amount: unknown, currency: unknown) {
  const safeCurrency = currency === "USD" ? "USD" : "MXN";
  const formatted = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: safeCurrency,
    minimumFractionDigits: 2,
  }).format(finiteAmount(amount));

  return `${formatted} ${safeCurrency}`;
}

function movementCountLabel(count: unknown) {
  const safeCount = finiteCount(count);
  return `${safeCount} ${safeCount === 1 ? "movimiento" : "movimientos"}`;
}

function formatRegistrationDate(value: unknown) {
  if (typeof value !== "string" || value.trim() === "") return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return registrationDateFormatter.format(date);
}

function accountSubtitle(account: FinancialAccount) {
  const institution =
    account.institution ?? (account.type === "cash" ? "Fondos en efectivo" : null);

  return [institution, accountTypeLabels[account.type], account.currency]
    .filter(Boolean)
    .join(" · ");
}

function isFinalStatus(status: string) {
  return status === "collected" || status === "paid" || status === "completed";
}

function getAllTransactionsType(
  transactions: TransactionView[],
  type: "income" | "expense",
  status: "collected" | "paid"
) {
  return transactions.filter(transaction => 
    transaction.type === type && transaction.status === status
  );
}

function getTotalMountTransactions(transactions: TransactionView[]) {
  return transactions.reduce((acc, transaction) => acc + transaction.amount, 0);
}

function StatusBadge({ status }: { status: string }) {
  const final = isFinalStatus(status);
  const Icon = final ? CheckCircle2 : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        final
          ? "bg-primary/10 text-primary ring-1 ring-primary/25"
          : "bg-overlay-strong text-muted-foreground"
      }`}
    >
      <Icon className="h-3 w-3" />
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

function TypeIconBadge({ type }: { type: string }) {
  const Icon =
    type === "income"
      ? ArrowUpRight
      : type === "expense"
        ? ArrowDownRight
        : ArrowLeftRight;

  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
      <Icon className="h-4 w-4" />
    </span>
  );
}

function amountForAccount(row: TransactionView, accountId: string) {
  const isOutflow =
    row.type === "expense"
    || (row.type === "transfer" && row.from_account_id === accountId);

  const prefix = isOutflow ? "-" : "+";
  const className = isOutflow ? "text-foreground" : "text-primary";

  return {
    className,
    label: `${prefix}$${row.amount.toLocaleString("es-MX")}`,
  };
}

function RecentMovementsSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }, (_, index) => (
        <tr key={index}>
          <td className="px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Skeleton width={36} height={36} radius={12} />
              <Skeleton width={148} height={14} />
            </div>
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={96} height={14} />
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={112} height={14} />
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={84} height={24} radius={999} />
          </td>
          <td className="px-5 py-3.5">
            <div className="flex justify-end">
              <Skeleton width={72} height={14} />
            </div>
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={132} height={14} />
          </td>
        </tr>
      ))}
    </>
  );
}

export function AccountDetail({
  account,
  onBack,
  onEdit,
}: {
  account: FinancialAccount;
  onBack: () => void;
  onEdit: (trigger: HTMLElement) => void;
}) {
  const reduceMotion = useReducedMotion();
  const fade = { duration: reduceMotion ? 0 : 0.22, ease: "easeOut" as const };
  const [accountTransactions, setAccountTransactions] = useState<TransactionView[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;
  const totalPages = Math.max(1, Math.ceil(accountTransactions.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedTransactions = accountTransactions.slice(startIndex, endIndex);

  useEffect(() => {
    let active = true;

    async function getTransactions() {
      try {
        setLoading(true);
        setCurrentPage(1);
        const response = await getTransactionsFromAccount(account.id);
        if (!active) return;
        console.log("Saldo inicial, y fecha del saldo:", account.opening_balance, account.opening_balance_date);
        console.log("Movimientos de esta cuenta", response.transactions);
        setAccountTransactions(response.transactions);
      } catch {
        if (!active) return;
        setAccountTransactions([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    getTransactions();

    return () => {
      active = false;
    };
  }, [account.id]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const transactionsOrderByDate = accountTransactions.sort((a, b) => a.occurred_at.localeCompare(b.occurred_at));

  const countTotalIncomes = getAllTransactionsType(accountTransactions, "income", "collected");
  const totalIncomes = getTotalMountTransactions(countTotalIncomes);

  const countTotalExpense = getAllTransactionsType(accountTransactions, "expense", "paid");
  const totalExpense = getTotalMountTransactions(countTotalExpense);


  const Icon = account.type === "cash" ? Banknote : Landmark;
  const monthStats = [
    {
      label: "Saldo actual",
      value: formatMoney(account.current_balance, account.currency),
      note: "Saldo registrado en Finnancer",
      icon: CircleDollarSign,
    },
    {
      label: "Ingresos del mes",
      value: formatMoney(totalIncomes, account.currency),
      note: movementCountLabel(countTotalIncomes.length),
      icon: ArrowUpRight,
    },
    {
      label: "Gastos del mes",
      value: formatMoney(totalExpense, account.currency),
      note: movementCountLabel(countTotalExpense.length),
      icon: ArrowDownRight,
    },
  ];
  const institution =
    account.institution ?? (account.type === "cash" ? "Fondos en efectivo" : "Sin institución");
  const details = [
    { label: "Nombre de la cuenta", value: account.name },
    { label: "Institución", value: institution },
    { label: "Tipo de cuenta", value: accountTypeLabels[account.type] },
    { label: "Moneda", value: account.currency },
    { label: "Saldo inicial", value: formatMoney(account.opening_balance, account.currency) },
    {
      label: "Fecha de registro",
      value: formatRegistrationDate(account.created_at),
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
        Volver a mis cuentas
      </button>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {account.name}
            </h1>
            <p className="mt-1 text-sm text-subtle">{accountSubtitle(account)}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Activa
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={(event) => onEdit(event.currentTarget)}
          className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground sm:self-auto"
        >
          <Pencil className="h-4 w-4" />
          Editar cuenta
        </button>
      </div>

      <section className="mt-5 grid gap-4 sm:grid-cols-3">
        {monthStats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-overlay-soft p-5 sm:p-6">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <stat.icon className="h-4 w-4 text-primary" />
              {stat.label}
            </p>
            <p className="mt-2 font-display text-2xl font-bold tracking-tight">{stat.value}</p>
            <p className="mt-1 text-xs text-subtle">{stat.note}</p>
          </div>
        ))}
      </section>

      <section
        className="mt-5 rounded-2xl border border-border bg-surface"
        aria-busy={loading}
      >
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Movimientos recientes</h2>
          <p className="mt-0.5 text-sm text-subtle">
            Consulta los últimos movimientos de esta cuenta.
          </p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {!loading && accountTransactions.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              className="px-6 py-12 text-center"
            >
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                <ArrowLeftRight className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-base font-semibold">
                Esta cuenta aún no tiene movimientos
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-subtle">
                Los ingresos y gastos de esta cuenta aparecerán aquí.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={loading ? "loading" : "ready"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
            >
              {loading ? (
                <span className="sr-only">Cargando movimientos recientes</span>
              ) : null}
              <div className="min-h-91 max-w-full overflow-x-auto">
                <motion.div
                  key={loading ? "loading" : currentPage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={fade}
                  className="w-fit min-w-full"
                >
                  <table className="w-full min-w-0 text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-overlay-soft/80 text-[10px] font-medium uppercase tracking-wide text-faint">
                        <th className="px-5 py-3 font-medium">Concepto</th>
                        <th className="px-5 py-3 font-medium">Categoría</th>
                        <th className="px-5 py-3 font-medium">Tipo de transacción</th>
                        <th className="px-5 py-3 font-medium">Estado</th>
                        <th className="px-5 py-3 text-right font-medium">Monto</th>
                        <th className="px-5 py-3 font-medium">Fecha y hora</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {loading ? (
                        <RecentMovementsSkeleton />
                      ) : (
                        paginatedTransactions.map((row) => {
                          const amount = amountForAccount(row, account.id);
                          return (
                            <tr
                              key={row.id}
                              className="transition-colors hover:bg-overlay-soft"
                            >
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <TypeIconBadge type={row.type} />
                                  <span className="whitespace-nowrap text-[12px] font-medium text-foreground">
                                    {row.concept}
                                  </span>
                                </div>
                              </td>
                              <td
                                className={`whitespace-nowrap px-5 py-3.5 text-[11px] ${
                                  row.category?.name
                                    ? "text-muted-foreground"
                                    : "text-subtle/60"
                                }`}
                              >
                                {row.category?.name ?? "Sin categoría"}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 text-[11px] text-muted-foreground">
                                {TYPE_LABEL[row.type] ?? row.type}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 text-[11px]">
                                <StatusBadge status={row.status} />
                              </td>
                              <td
                                className={`whitespace-nowrap px-5 py-3.5 text-right font-semibold ${amount.className}`}
                              >
                                {amount.label}
                                <p className="text-[10px] font-medium text-muted-foreground">
                                  {account.currency}
                                </p>
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 text-[11px] text-muted-foreground">
                                {formatDateTime(row.occurred_at)}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </motion.div>
              </div>

              <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                {loading ? (
                  <Skeleton width={148} height={12} radius={6} />
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Mostrando{" "}
                    {accountTransactions.length > 0 ? startIndex + 1 : "0"}–
                    {Math.min(endIndex, accountTransactions.length)} de{" "}
                    {accountTransactions.length} movimientos
                  </p>
                )}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={loading || currentPage === 1}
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
                      disabled={loading}
                      onClick={() => setCurrentPage(index + 1)}
                      className={`${
                        currentPage === index + 1
                          ? "border-muted bg-overlay-strong text-muted-foreground/80"
                          : "border-border bg-white text-muted-foreground"
                      } grid h-8 w-8 place-items-center rounded-lg border text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={loading || currentPage >= totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    aria-label="Página siguiente"
                    className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <div className="mt-5 grid items-stretch gap-4 lg:grid-cols-5">
        <div className="h-full lg:col-span-3">
          <BalanceEvolutionChart
            accountId={account.id}
            openingBalance={account.opening_balance}
            openingBalanceDate={account.opening_balance_date}
            currentBalance={account.current_balance}
            currency={account.currency}
            accountTransactions={transactionsOrderByDate}
          />
        </div>
        <section className="h-full rounded-2xl border border-border bg-surface lg:col-span-2">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Información de la cuenta</h2>
        </div>
        <dl>
          {details.map((detail) => (
            <div key={detail.label} className="flex items-start justify-between gap-6 px-5 py-3">
              <dt className="text-sm text-subtle">{detail.label}</dt>
              <dd className="text-right text-sm font-medium text-foreground">{detail.value}</dd>
            </div>
          ))}
        </dl>
        </section>
      </div>
    </div>
  );
}
