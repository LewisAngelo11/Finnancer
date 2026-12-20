import { apiRequest } from "@/lib/services/api";

export type AccountType = "bank" | "cash" | "savings" | "other";

export type TransactionView = {
  id: string;
  type: "income" | "expense" | "transfer" | string;
  concept: string;
  amount: number;
  status: string;
  occurred_at: string;
  from_account_id: string | null;
  to_account_id: string | null;
  category: { id: string; name: string } | null;
}

export type FinancialAccount = {
  id: string;
  name: string;
  institution: string | null;
  type: AccountType;
  last_four: string | null;
  currency: "MXN" | "USD";
  opening_balance: number;
  opening_balance_date: string;
  current_balance: number;
  created_at: string;
  archived_at?: string;
  month_income: number;
  month_income_count: number;
  month_expense: number;
  month_expense_count: number;
  recentTransactions?: TransactionView[];
};

export type CreateFinancialAccountInput = {
  name: string;
  institution: string;
  type: AccountType;
  currency: "MXN";
  last_four: string | null;
  opening_balance: number | null;
  opening_balance_date: FormDataEntryValue | null;
};

function finiteAmount(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function finiteCount(value: unknown) {
  const count = finiteAmount(value);
  return count > 0 ? Math.trunc(count) : 0;
}

function normalizeFinancialAccount(account: FinancialAccount): FinancialAccount {
  const openingBalance = finiteAmount(account.opening_balance);
  const monthIncome = finiteAmount(account.month_income);
  const monthExpense = finiteAmount(account.month_expense);
  const reportedBalance = finiteAmount(account.current_balance);

  return {
    ...account,
    currency: account.currency === "USD" ? "USD" : "MXN",
    opening_balance: openingBalance,
    current_balance: Number.isFinite(Number(account.current_balance))
      ? reportedBalance
      : openingBalance + monthIncome - monthExpense,
    month_income: monthIncome,
    month_income_count: finiteCount(account.month_income_count),
    month_expense: monthExpense,
    month_expense_count: finiteCount(account.month_expense_count),
  };
}

export function accountOption(account: FinancialAccount) {
  return {
    value: account.id,
    label: account.archived_at ? `${account.name} (archivada)` : account.name,
  };
}

export async function listFinancialAccounts() {
  const data = await apiRequest<{ accountsCurrentBalance: FinancialAccount[] }>(
    "/api/accounts",
    { cache: "no-store" },
    "No se pudieron cargar las cuentas bancarias",
  );

  return (data.accountsCurrentBalance ?? []).map(normalizeFinancialAccount);
}

export async function getTransactionsFromAccount(accountId: string) {
  const data = await apiRequest<{
    recentTransactions?: TransactionView[];
    transactions?: TransactionView[];
  }>(
    `/api/accounts/${accountId}`,
    { cache: "no-store" },
    "No se pudieron cargar los movimientos de esta cuenta."
  );

  return {
    transactions: data.recentTransactions ?? data.transactions ?? [],
  };
}

export function createFinancialAccount(input: CreateFinancialAccountInput) {
  return apiRequest<{ account: FinancialAccount }>(
    "/api/accounts",
    { method: "POST", body: input },
    "No se pudo crear la cuenta.",
  );
}

export function updateFinancialAccount(
  input: Omit<CreateFinancialAccountInput, "type" | "currency"> & { id: string },
) {
  return apiRequest<{ account: FinancialAccount }>(
    "/api/accounts",
    { method: "PATCH", body: input },
    "No se pudo actualizar la cuenta.",
  );
}
