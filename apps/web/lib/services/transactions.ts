import { apiRequest } from "@/lib/services/api";

export type TransactionType = "income" | "expense" | "transfer";
export type PaymentMethod = "cash" | "bank_transfer" | "debit_card" | "other";
export type TransactionStatus = | "pending" | "collected" | "paid" | "completed" | "cancelled";

export type TransactionRelation = {
    id: string;
    name: string;
};

export type TransactionRecord = {
    id: string;
    financial_space_id: string;
    type: TransactionType;
    concept: string;
    payment_method: PaymentMethod | null;
    amount: number;
    occurred_at: string;
    reference: string | null;
    from_account_id: string | null;
    to_account_id: string | null;
    contact_id: string | null;
    category_id: string | null;
    status: TransactionStatus;
    notes: string | null;
    creator: TransactionRelation | null;

    // Entidades relacionadas
    category: TransactionRelation | null;
    contact: TransactionRelation | null;
    from_account: TransactionRelation | null;
    to_account: TransactionRelation | null;
};

/** Cuerpo que espera POST/PATCH /api/transactions. La API arma occurred_at. */
export type TransactionInput = {
    type: TransactionType;
    concept: string;
    payment_method?: PaymentMethod | null;
    amount: number;
    date: string;
    time: string;
    reference?: string | null;
    from_account_id?: string | null;
    to_account_id?: string | null;
    contact_id?: string | null;
    category_id?: string | null;
    status: TransactionStatus;
    notes?: string | null;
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

function isTransactionStatus(value: unknown): value is TransactionStatus {
    return (
        value === "pending"
        || value === "collected"
        || value === "paid"
        || value === "completed"
        || value === "cancelled"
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

// Normalizar las relaciones en transacciones
function normalizeTransactionRelation(value: unknown): TransactionRelation | null {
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
export function normalizeTransactionRecord(value: unknown): TransactionRecord | null {
    if (!value || typeof value !== "object") return null;

    const row = value as Partial<TransactionRecord>;
    const concept = typeof row.concept === "string" ? row.concept.trim() : "";
    const amount = typeof row.amount === "number" ? row.amount : Number(row.amount);
    const paymentMethod = row.payment_method ?? null;

    if (typeof row.id !== "string" || row.id.length === 0) return null;
    if (typeof row.financial_space_id !== "string" || row.financial_space_id.length === 0) {
        return null;
    }
    if (!isTransactionType(row.type) || concept.length === 0) return null;
    if (!isTransactionStatus(row.status)) return null;
    if (!Number.isFinite(amount)) return null;
    if (typeof row.occurred_at !== "string" || row.occurred_at.length === 0) return null;
    if (paymentMethod !== null && !isPaymentMethod(paymentMethod)) return null;

    return {
        id: row.id,
        financial_space_id: row.financial_space_id,
        type: row.type,
        concept,
        payment_method: paymentMethod,
        amount,
        occurred_at: row.occurred_at,
        reference: optionalText(row.reference),
        from_account_id: optionalId(row.from_account_id),
        to_account_id: optionalId(row.to_account_id),
        contact_id: optionalId(row.contact_id),
        category_id: optionalId(row.category_id),
        status: row.status,
        notes: optionalText(row.notes),

        // Retornar relaciones normalizadas
        creator: normalizeTransactionRelation(row.creator),
        category: normalizeTransactionRelation(row.category),
        contact: normalizeTransactionRelation(row.contact),
        from_account: normalizeTransactionRelation(row.from_account),
        to_account: normalizeTransactionRelation(row.to_account),
    };
}

// Retornar las transacciones por tipo
export function transactionOf(records: TransactionRecord[], type: TransactionType) {
    return records.filter((record) => record.type === type);
}

export function createTransaction(input: TransactionInput) {
    return apiRequest<{ transaction: TransactionRecord }>(
        "/api/transactions",
        { method: "POST", body: input },
        "No se pudo registrar la transacción."
    );
}

export async function listTransactions() {
    const data = await apiRequest<{ transactions: unknown }>(
        "/api/transactions",
        { cache: "no-store" },
        "No se pudieron obtener la lista de transacciones."
    );
    const rows = Array.isArray(data.transactions) ? data.transactions : [];

    return rows.flatMap((row) => {
        const transaction = normalizeTransactionRecord(row);
        return transaction ? [transaction] : [];
    });
}

export async function updateTransaction(id: string, input: TransactionInput) {
    return apiRequest<{ transaction: TransactionRecord }>(
        "/api/transactions",
        { method: "PATCH", body: { ...input, id } },
        "No se pudo actualizar la transacción."
    );
}
