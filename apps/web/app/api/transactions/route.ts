import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

type TransactionType = "income" | "expense" | "transfer";
type PaymentMethod = "cash" | "debit_card" | "bank_transfer" | "other";
type AccountType = "bank" | "cash" | "savings" | "other";
type TransactionStatus = "pending" | "collected" | "paid" | "completed" | "cancelled";

type CreateTransactionBody = {
    concept: unknown;
    type: unknown;
    payment_method?: unknown;
    amount: unknown;
    date: unknown;
    time: unknown;
    contact_id?: unknown;
    from_account_id?: unknown;
    to_account_id?: unknown;
    category_id?: unknown;
    reference?: unknown;
    status: unknown;
    notes?: unknown;
};

type TransactionWrite = {
    concept: string;
    type: TransactionType;
    payment_method: PaymentMethod | null;
    amount: number;
    occurred_at: string;
    contact_id: string | null;
    from_account_id: string | null;
    to_account_id: string | null;
    category_id: string | null;
    reference: string | null;
    status: TransactionStatus;
    notes: string | null;
};

type ValidAccountTypeWithMethod = Record<PaymentMethod, AccountType[]>;

const transactionsColumns = "id, financial_space_id, type, concept, payment_method, amount, occurred_at, reference, from_account_id, to_account_id, contact_id, category_id, status, notes, created_by";

// Mapa alineado a la migración: debit_card → solo bank.
const validAccountTypeWithMethod: ValidAccountTypeWithMethod = {
    cash: ["cash"],
    debit_card: ["bank"],
    bank_transfer: ["bank", "savings"],
    other: ["bank", "cash", "savings", "other"],
};

async function getCurrentMembership(
    supabase: Awaited<ReturnType<typeof createClient>>,
    userId: string,
) {
    const { data, error } = await supabase
        .from("financial_space_memberships")
        .select("financial_space_id, role")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

    return { membership: data, error };
}

async function getAccountById(
    supabase: Awaited<ReturnType<typeof createClient>>,
    accountId: string,
    financialSpaceId: string
) {
    const { data, error } = await supabase
        .from("financial_accounts")
        .select("type")
        .eq("id", accountId,)
        .eq("financial_space_id", financialSpaceId)
        .limit(1)
        .maybeSingle();
    
    return { accountType: data, error };
}

function isTransactionConcept(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0 && value.trim().length <= 120;
}

function isTransactionType(value: unknown): value is TransactionType {
    return value === "income" || value === "expense" || value === "transfer";
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
    return value === "cash" || value === "debit_card" || value === "bank_transfer" || value === "other";
}

function isTransactionStatus(value: unknown): value is TransactionStatus {
    return value === "pending"
        || value === "collected"
        || value === "paid"
        || value === "completed"
        || value === "cancelled";
}

function isStatusAllowedForType(type: TransactionType, status: TransactionStatus) {
    if (type === "income") {
        return status === "pending" || status === "collected" || status === "cancelled";
    }
    if (type === "expense") {
        return status === "pending" || status === "paid" || status === "cancelled";
    }
    return status === "pending" || status === "completed" || status === "cancelled";
}

function isValidAccountType(paymentMethod: PaymentMethod, accountType: AccountType) {
    return validAccountTypeWithMethod[paymentMethod].includes(accountType);
}

function isMoneyAmount(value: unknown): value is number {
    if (typeof value !== "number" || !Number.isFinite(value)) return false;
    if (Math.abs(value) >= 1_000_000_000_000) return false;

    return Math.abs(value * 100 - Math.round(value * 100)) < 0.001;
}

function isPositiveMoneyAmount(value: unknown): value is number {
    return isMoneyAmount(value) && value > 0;
}

function isUuid(value: unknown): value is string {
    return typeof value === "string"
        && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function optionalUuid(value: unknown) {
    if (value === undefined || value === null) return null;
    if (!isUuid(value)) return undefined;
    return value;
}

function optionalText(value: unknown, maxLength: number) {
    if (value === undefined || value === null) return null;
    if (typeof value !== "string") return undefined;

    const trimmed = value.trim();
    if (trimmed.length === 0) return null;
    if (trimmed.length > maxLength) return undefined;
    return trimmed;
}

// Fecha calendario real en formato YYYY-MM-DD (mismo criterio que cuentas).
function isRealDate(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return date.getUTCFullYear() === year
        && date.getUTCMonth() === month - 1
        && date.getUTCDate() === day;
}

// Hora en formato HH:mm (24 horas), como el input del formulario.
function isRealTime(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{2}:\d{2}$/.test(value)) return false;

    const [hour, minute] = value.split(":").map(Number);

    return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

// Fecha + hora válidas juntas (para armar occurred_at).
function isValidDateTime(date: unknown, time: unknown): boolean {
    return isRealDate(date) && isRealTime(time);
}

function invalidTransactionData() {
    return Response.json({ error: "Datos de la transacción no válidos." }, { status: 400 });
}

function readTransactionWrite(body: CreateTransactionBody): TransactionWrite | Response {
    if (!isTransactionConcept(body.concept) || !isTransactionType(body.type)) {
        return invalidTransactionData();
    }

    if (!isPositiveMoneyAmount(body.amount)) {
        return invalidTransactionData();
    }

    if (!isTransactionStatus(body.status) || !isStatusAllowedForType(body.type, body.status)) {
        return invalidTransactionData();
    }

    if (!isValidDateTime(body.date, body.time)) {
        return invalidTransactionData();
    }

    const notes = optionalText(body.notes, 280);
    const reference = optionalText(body.reference, 120);
    const contactId = optionalUuid(body.contact_id);
    const fromAccountId = optionalUuid(body.from_account_id);
    const toAccountId = optionalUuid(body.to_account_id);
    const categoryId = optionalUuid(body.category_id);

    if (
        notes === undefined
        || reference === undefined
        || contactId === undefined
        || fromAccountId === undefined
        || toAccountId === undefined
        || categoryId === undefined
    ) {
        return invalidTransactionData();
    }

    const date = body.date as string;
    const time = body.time as string;
    const occurredAt = `${date}T${time}:00`;

    if (body.type === "transfer") {
        if (
            body.payment_method != null
            || categoryId !== null
            || contactId !== null
        ) {
            return invalidTransactionData();
        }

        if (body.status === "completed") {
            if (fromAccountId === null || toAccountId === null || fromAccountId === toAccountId) {
                return invalidTransactionData();
            }
        } else if (
            fromAccountId !== null
            && toAccountId !== null
            && fromAccountId === toAccountId
        ) {
            return invalidTransactionData();
        }

        return {
            concept: body.concept.trim(),
            type: body.type,
            payment_method: null,
            amount: body.amount,
            occurred_at: occurredAt,
            contact_id: null,
            from_account_id: fromAccountId,
            to_account_id: toAccountId,
            category_id: null,
            reference,
            status: body.status,
            notes,
        };
    }

    // income / expense
    if (!isPaymentMethod(body.payment_method) || categoryId === null) {
        return invalidTransactionData();
    }

    if (body.type === "income") {
        if (fromAccountId !== null) {
            return invalidTransactionData();
        }
        if (body.status === "collected" && toAccountId === null) {
            return invalidTransactionData();
        }
    }

    if (body.type === "expense") {
        if (toAccountId !== null) {
            return invalidTransactionData();
        }
        if (body.status === "paid" && fromAccountId === null) {
            return invalidTransactionData();
        }
    }

    return {
        concept: body.concept.trim(),
        type: body.type,
        payment_method: body.payment_method,
        amount: body.amount,
        occurred_at: occurredAt,
        contact_id: contactId,
        from_account_id: fromAccountId,
        to_account_id: toAccountId,
        category_id: categoryId,
        reference,
        status: body.status,
        notes,
    };
}

export async function GET() {
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    if (!user) {
        return Response.json({ error: "No has iniciado sesión." }, { status: 401 });
    }
    
    const { membership, error: membershipError } = await getCurrentMembership(supabase, user.id);

    if (membershipError) {
        return Response.json({ error: "No se pudieron cargar las transacciones." }, { status: 500 });
    }

    if (!membership) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    const financialSpaceId = membership.financial_space_id;

    const { data: transactions, error: transactionsError } = await supabase
        .from("transactions")
        .select(`
            ${transactionsColumns},
            category:categories(id, name),
            contact:contacts(id, name),
            from_account:financial_accounts!from_account_id(id, name),
            to_account:financial_accounts!to_account_id(id, name),
            creator:profiles!created_by(id, name:full_name)
        `)
        .eq("financial_space_id", financialSpaceId)
        .order("occurred_at", { ascending: false });

    if (transactionsError) {
        return Response.json({ error: "No se pudieron cargar las transacciones." }, { status: 500 });
    }

    return Response.json({ transactions: transactions ?? [] }, { status: 200 });
}

export async function POST(request: NextRequest) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
        return Response.json({ error: "No has iniciado sesión." }, { status: 401 });
    }

    const currentMembership = await getCurrentMembership(supabase, data.user.id);
    const role = currentMembership.membership?.role;
    const financialSpaceId = currentMembership.membership?.financial_space_id;

    if (currentMembership.error) {
        return Response.json({ error: "No se pudo registrar la transacción." }, { status: 500 });
    }

    if (!role || !financialSpaceId) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin" && role !== "member") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    let body: CreateTransactionBody;

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return Response.json({ error: "El cuerpo de la solicitud no es válido." }, { status: 400 });
        }

        body = payload as CreateTransactionBody;
    } catch {
        return Response.json({ error: "Solicitud inválida." }, { status: 400 });
    }

    // En alta no se crea directamente como cancelled.
    if (body.status === "cancelled") {
        return invalidTransactionData();
    }

    const write = readTransactionWrite(body);

    if (write instanceof Response) return write;

    const { data: transaction, error: transactionError } = await supabase
        .from("transactions")
        .insert({
            financial_space_id: financialSpaceId,
            type: write.type,
            concept: write.concept,
            payment_method: write.payment_method,
            amount: write.amount,
            occurred_at: write.occurred_at,
            reference: write.reference,
            from_account_id: write.from_account_id,
            to_account_id: write.to_account_id,
            contact_id: write.contact_id,
            category_id: write.category_id,
            status: write.status,
            notes: write.notes,
        })
        .select(transactionsColumns)
        .single();

    if (transactionError) {
        if (transactionError.code === "42501") {
            return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
        }

        if (transactionError.code === "23514") {
            return Response.json({ error: "Datos de la transacción no válidos." }, { status: 400 });
        }

        return Response.json({ error: "No se pudo registrar la transacción." }, { status: 500 });
    }

    return Response.json({ transaction }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
        return Response.json({ error: "No has iniciado sesión." }, { status: 401 });
    }

    const currentMembership = await getCurrentMembership(supabase, data.user.id);
    const role = currentMembership.membership?.role;
    const financialSpaceId = currentMembership.membership?.financial_space_id;

    if (currentMembership.error) {
        return Response.json({ error: "No se pudo editar la transacción." }, { status: 500 });
    }

    if (!role || !financialSpaceId) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin" && role !== "member") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    let body: CreateTransactionBody & { id?: unknown };

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return Response.json({ error: "El cuerpo de la petición no es válido." }, { status: 400 });
        }

        body = payload as CreateTransactionBody & { id?: unknown };
    } catch {
        return Response.json({ error: "Solicitud inválida." }, { status: 400 });
    }

    if (!isUuid(body.id)) {
        return Response.json({ error: "Datos de la transacción no válidos." }, { status: 400 });
    }

    const { data: existing, error: existingError } = await supabase
        .from("transactions")
        .select("id, category_id")
        .eq("id", body.id)
        .eq("financial_space_id", financialSpaceId)
        .maybeSingle();

    if (existingError) {
        return Response.json({ error: "No se pudo editar la transacción." }, { status: 500 });
    }

    if (!existing) {
        return Response.json({ error: "No encontramos esa transacción." }, { status: 404 });
    }

    const update = readTransactionWrite(body);
    if (update instanceof Response) return update;

    const { data: transaction, error: transactionError } = await supabase
        .from("transactions")
        .update({
            concept: update.concept,
            payment_method: update.payment_method,
            amount: update.amount,
            occurred_at: update.occurred_at,
            reference: update.reference,
            from_account_id: update.from_account_id,
            to_account_id: update.to_account_id,
            contact_id: update.contact_id,
            // UPDATE OF category_id valida que esté activa, incluso si el valor no cambió.
            ...(existing.category_id === update.category_id ? {} : { category_id: update.category_id }),
            status: update.status,
            notes: update.notes,
        })
        .eq("id", existing.id)
        .eq("financial_space_id", financialSpaceId)
        .select(transactionsColumns)
        .single();

    if (transactionError) {
        if (transactionError.code === "42501") {
            return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
        }

        if (transactionError.code === "23514") {
            if (transactionError.message?.includes("transactions_settled_fields_immutable")) {
                return Response.json(
                    { error: "No puedes cambiar monto, cuentas, forma de pago ni fecha de una transacción liquidada." },
                    { status: 409 },
                );
            }

            if (transactionError.message?.includes("transactions_status_transition_invalid")) {
                return Response.json(
                    { error: "No puedes cambiar el estado de una transacción ya liquidada o cancelada." },
                    { status: 409 },
                );
            }
            
            return Response.json({ error: "Datos de la transacción no válidos." }, { status: 400 });
        }
        return Response.json({ error: "No se pudo editar la transacción." }, { status: 500 });
    }

    return Response.json({ transaction }, { status: 200 });
}
