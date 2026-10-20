import { apiRequest } from "@/lib/services/api";

export type AccountType = "bank" | "cash" | "savings" | "other";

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

export async function listFinancialAccounts() {
  const data = await apiRequest<{ accountsCurrentBalance: FinancialAccount[] }>(
    "/api/accounts",
    { cache: "no-store" },
    "No se pudieron cargar las cuentas bancarias",
  );

  return data.accountsCurrentBalance ?? [];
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
