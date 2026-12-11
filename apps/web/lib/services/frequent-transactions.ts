import { apiRequest } from "@/lib/services/api";
import type {
  PaymentMethod,
  TransactionRelation,
  TransactionType,
} from "@/lib/services/transactions";

export type FrequentDefaultStatus = "pending" | "collected" | "paid" | "completed";

export type FrequentTransactionRecord = {
  id: string;
  financial_space_id: string;
  name: string;
  type: TransactionType;
  concept: string;
  payment_method: PaymentMethod | null;
  default_amount: number | null;
  reference: string | null;
  from_account_id: string | null;
  to_account_id: string | null;
  contact_id: string | null;
  category_id: string | null;
  default_status: FrequentDefaultStatus;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;

  category: TransactionRelation | null;
  contact: TransactionRelation | null;
  from_account: TransactionRelation | null;
  to_account: TransactionRelation | null;
};

/** Cuerpo para POST /api/frequent-transactions. */
export type FrequentTransactionInput = {
  name: string;
  type: TransactionType;
  concept: string;
  payment_method?: PaymentMethod | null;
  default_amount?: number | null;
  reference?: string | null;
  from_account_id?: string | null;
  to_account_id?: string | null;
  contact_id?: string | null;
  category_id?: string | null;
  default_status: FrequentDefaultStatus;
  notes?: string | null;
};

/** Cuerpo para PATCH (sin type: no se cambia tras crear). */
export type FrequentTransactionUpdateInput = {
  name: string;
  concept: string;
  payment_method?: PaymentMethod | null;
  default_amount?: number | null;
  reference?: string | null;
  from_account_id?: string | null;
  to_account_id?: string | null;
  contact_id?: string | null;
  category_id?: string | null;
  default_status: FrequentDefaultStatus;
  notes?: string | null;
  archived_at?: string | null;
};

export type ListFrequentTransactionsOptions = {
  type?: TransactionType;
  includeArchived?: boolean;
};

function isTransactionType(value: unknown): value is TransactionType {
  return value === "income" || value === "expense" || value === "transfer";
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return (
    value === "cash"
    || value === "bank_transfer"
    || value === "debit_card"
    || value === "other"
  );
}

function isFrequentDefaultStatus(value: unknown): value is FrequentDefaultStatus {
  return (
    value === "pending"
    || value === "collected"
    || value === "paid"
    || value === "completed"
  );
}

function optionalText(value: unknown) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function optionalId(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function optionalAmount(value: unknown) {
  if (value === null || value === undefined) return null;
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return null;
  return amount;
}

function normalizeRelation(value: unknown): TransactionRelation | null {
  if (!value || typeof value !== "object") return null;

  const row = value as Partial<TransactionRelation>;

  if (typeof row.id !== "string" || !row.id.trim()) return null;
  if (typeof row.name !== "string" || !row.name.trim()) return null;

  return {
    id: row.id.trim(),
    name: row.name.trim(),
  };
}

/** Ajusta la forma de una fila de la API. Las reglas de negocio las aplica el backend. */
export function normalizeFrequentTransactionRecord(
  value: unknown,
): FrequentTransactionRecord | null {
  if (!value || typeof value !== "object") return null;

  const row = value as Partial<FrequentTransactionRecord>;
  const name = typeof row.name === "string" ? row.name.trim() : "";
  const concept = typeof row.concept === "string" ? row.concept.trim() : "";
  const paymentMethod = row.payment_method ?? null;
  const defaultAmount = optionalAmount(row.default_amount);

  if (typeof row.id !== "string" || row.id.length === 0) return null;
  if (typeof row.financial_space_id !== "string" || row.financial_space_id.length === 0) {
    return null;
  }
  if (name.length === 0 || concept.length === 0) return null;
  if (!isTransactionType(row.type)) return null;
  if (!isFrequentDefaultStatus(row.default_status)) return null;
  if (paymentMethod !== null && !isPaymentMethod(paymentMethod)) return null;
  if (row.default_amount != null && defaultAmount === null) return null;

  return {
    id: row.id,
    financial_space_id: row.financial_space_id,
    name,
    type: row.type,
    concept,
    payment_method: paymentMethod,
    default_amount: defaultAmount,
    reference: optionalText(row.reference),
    from_account_id: optionalId(row.from_account_id),
    to_account_id: optionalId(row.to_account_id),
    contact_id: optionalId(row.contact_id),
    category_id: optionalId(row.category_id),
    default_status: row.default_status,
    notes: optionalText(row.notes),
    created_by: optionalId(row.created_by),
    created_at: typeof row.created_at === "string" ? row.created_at : "",
    updated_at: typeof row.updated_at === "string" ? row.updated_at : "",
    archived_at: typeof row.archived_at === "string" ? row.archived_at : null,
    category: normalizeRelation(row.category),
    contact: normalizeRelation(row.contact),
    from_account: normalizeRelation(row.from_account),
    to_account: normalizeRelation(row.to_account),
  };
}

export function frequentTransactionsOf(
  records: FrequentTransactionRecord[],
  type: TransactionType,
) {
  return records.filter(
    (record) => record.type === type && record.archived_at === null,
  );
}

function buildListPath(options: ListFrequentTransactionsOptions = {}) {
  const params = new URLSearchParams();

  if (options.type) {
    params.set("type", options.type);
  }
  if (options.includeArchived) {
    params.set("include_archived", "true");
  }

  const query = params.toString();
  return query.length > 0
    ? `/api/frequent-transactions?${query}`
    : "/api/frequent-transactions";
}

export async function listFrequentTransactions(
  options: ListFrequentTransactionsOptions = {},
) {
  const data = await apiRequest<{ frequentTransactions: unknown }>(
    buildListPath(options),
    { cache: "no-store" },
    "No se pudieron obtener las transacciones frecuentes.",
  );

  const rows = Array.isArray(data.frequentTransactions)
    ? data.frequentTransactions
    : [];

  return rows.flatMap((row) => {
    const frequent = normalizeFrequentTransactionRecord(row);
    return frequent ? [frequent] : [];
  });
}

export function createFrequentTransaction(input: FrequentTransactionInput) {
  return apiRequest<{ frequentTransaction: FrequentTransactionRecord }>(
    "/api/frequent-transactions",
    { method: "POST", body: input },
    "No se pudo registrar la transacción frecuente.",
  );
}

export function updateFrequentTransaction(
  id: string,
  input: FrequentTransactionUpdateInput,
) {
  return apiRequest<{ frequentTransaction: FrequentTransactionRecord }>(
    "/api/frequent-transactions",
    { method: "PATCH", body: { ...input, id } },
    "No se pudo actualizar la transacción frecuente.",
  );
}
