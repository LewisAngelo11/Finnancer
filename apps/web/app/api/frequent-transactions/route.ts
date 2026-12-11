import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

type FrequentTransactionType = "income" | "expense" | "transfer";
type PaymentMethod = "cash" | "debit_card" | "bank_transfer" | "other";
type AccountType = "bank" | "cash" | "savings" | "other";
type FrequentDefaultStatus = "pending" | "collected" | "paid" | "completed";

type CreateFrequentTransactionBody = {
    name: unknown;
    type: unknown;
    concept: unknown;
    payment_method?: unknown;
    default_amount?: unknown;
    reference?: unknown;
    from_account_id?: unknown;
    to_account_id?: unknown;
    contact_id?: unknown;
    category_id?: unknown;
    default_status: unknown;
    notes?: unknown;
};

type UpdateFrequentTransactionBody = {
    id: unknown;
    name?: unknown;
    concept?: unknown;
    payment_method?: unknown;
    default_amount?: unknown;
    reference?: unknown;
    from_account_id?: unknown;
    to_account_id?: unknown;
    contact_id?: unknown;
    category_id?: unknown;
    default_status?: unknown;
    notes?: unknown;
    archived_at?: unknown;
};

/** Payload normalizado listo para insert en frequent_transactions. */
type FrequentTransactionWrite = {
    name: string;
    type: FrequentTransactionType;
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
};

/** Payload normalizado listo para update (sin type: no se cambia tras crear). */
type FrequentTransactionUpdate = {
    id: string;
    name: string;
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
    archived_at: string | null;
};

type ValidAccountTypeWithMethod = Record<PaymentMethod, AccountType[]>;

const frequentTransactionColumns =
    "id, financial_space_id, name, type, concept, payment_method, default_amount, reference, from_account_id, to_account_id, contact_id, category_id, default_status, notes, created_by, created_at, updated_at, archived_at";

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
    financialSpaceId: string,
) {
    const { data, error } = await supabase
        .from("financial_accounts")
        .select("type")
        .eq("id", accountId)
        .eq("financial_space_id", financialSpaceId)
        .is("archived_at", null)
        .limit(1)
        .maybeSingle();

    return { accountType: data, error };
}

function isFrequentName(value: unknown): value is string {
    return typeof value === "string"
        && value.trim().length > 0
        && value.trim().length <= 80;
}

function isFrequentConcept(value: unknown): value is string {
    return typeof value === "string"
        && value.trim().length > 0
        && value.trim().length <= 120;
}

function isFrequentType(value: unknown): value is FrequentTransactionType {
    return value === "income" || value === "expense" || value === "transfer";
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
    return value === "cash"
        || value === "debit_card"
        || value === "bank_transfer"
        || value === "other";
}

function isFrequentDefaultStatus(value: unknown): value is FrequentDefaultStatus {
    return value === "pending"
        || value === "collected"
        || value === "paid"
        || value === "completed";
}

function isStatusAllowedForType(
    type: FrequentTransactionType,
    status: FrequentDefaultStatus,
) {
    if (type === "income") {
        return status === "pending" || status === "collected";
    }
    if (type === "expense") {
        return status === "pending" || status === "paid";
    }
    return status === "pending" || status === "completed";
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

/** null = sin monto por defecto (se pide al usar). Nunca 0. */
function optionalDefaultAmount(value: unknown) {
    if (value === undefined || value === null) return null;
    if (!isPositiveMoneyAmount(value)) return undefined;
    return value;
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

/** ISO timestamptz o null para desarchivar. */
function optionalArchivedAt(value: unknown) {
    if (value === undefined || value === null) return null;
    if (typeof value !== "string" || value.trim().length === 0) return undefined;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return undefined;
    return date.toISOString();
}

function invalidFrequentData() {
    return Response.json(
        { error: "Datos de la transacción frecuente no válidos." },
        { status: 400 },
    );
}

/**
 * Normaliza y valida el cuerpo de creación según las reglas de la migración.
 * Devuelve el write listo para insert, o una Response 400.
 */
function readFrequentWrite(
    body: CreateFrequentTransactionBody,
): FrequentTransactionWrite | Response {
    if (
        !isFrequentName(body.name)
        || !isFrequentConcept(body.concept)
        || !isFrequentType(body.type)
    ) {
        return invalidFrequentData();
    }

    if (
        !isFrequentDefaultStatus(body.default_status)
        || !isStatusAllowedForType(body.type, body.default_status)
    ) {
        return invalidFrequentData();
    }

    const defaultAmount = optionalDefaultAmount(body.default_amount);
    const notes = optionalText(body.notes, 280);
    const reference = optionalText(body.reference, 120);
    const contactId = optionalUuid(body.contact_id);
    const fromAccountId = optionalUuid(body.from_account_id);
    const toAccountId = optionalUuid(body.to_account_id);
    const categoryId = optionalUuid(body.category_id);

    if (
        defaultAmount === undefined
        || notes === undefined
        || reference === undefined
        || contactId === undefined
        || fromAccountId === undefined
        || toAccountId === undefined
        || categoryId === undefined
    ) {
        return invalidFrequentData();
    }

    if (body.type === "transfer") {
        if (
            body.payment_method != null
            || categoryId !== null
            || contactId !== null
        ) {
            return invalidFrequentData();
        }

        if (body.default_status === "completed") {
            if (
                fromAccountId === null
                || toAccountId === null
                || fromAccountId === toAccountId
            ) {
                return invalidFrequentData();
            }
        } else if (
            fromAccountId !== null
            && toAccountId !== null
            && fromAccountId === toAccountId
        ) {
            return invalidFrequentData();
        }

        return {
            name: body.name.trim(),
            type: body.type,
            concept: body.concept.trim(),
            payment_method: null,
            default_amount: defaultAmount,
            reference,
            from_account_id: fromAccountId,
            to_account_id: toAccountId,
            contact_id: null,
            category_id: null,
            default_status: body.default_status,
            notes,
        };
    }

    // income / expense
    if (!isPaymentMethod(body.payment_method) || categoryId === null) {
        return invalidFrequentData();
    }

    if (body.type === "income") {
        if (fromAccountId !== null) {
            return invalidFrequentData();
        }
        if (body.default_status === "collected" && toAccountId === null) {
            return invalidFrequentData();
        }
    }

    if (body.type === "expense") {
        if (toAccountId !== null) {
            return invalidFrequentData();
        }
        if (body.default_status === "paid" && fromAccountId === null) {
            return invalidFrequentData();
        }
    }

    return {
        name: body.name.trim(),
        type: body.type,
        concept: body.concept.trim(),
        payment_method: body.payment_method,
        default_amount: defaultAmount,
        reference,
        from_account_id: fromAccountId,
        to_account_id: toAccountId,
        contact_id: contactId,
        category_id: categoryId,
        default_status: body.default_status,
        notes,
    };
}

/**
 * Normaliza y valida el cuerpo de actualización.
 * Requiere type en el body solo para validar status/cuentas coherentes con la fila;
 * el type no se escribe (no está en GRANT UPDATE).
 * Si archived_at viene omitido, se deja null (activo).
 */
function readFrequentUpdate(
    body: UpdateFrequentTransactionBody,
    type: FrequentTransactionType,
): FrequentTransactionUpdate | Response {
    if (!isUuid(body.id)) {
        return invalidFrequentData();
    }

    if (
        !isFrequentName(body.name)
        || !isFrequentConcept(body.concept)
    ) {
        return invalidFrequentData();
    }

    if (
        !isFrequentDefaultStatus(body.default_status)
        || !isStatusAllowedForType(type, body.default_status)
    ) {
        return invalidFrequentData();
    }

    const defaultAmount = optionalDefaultAmount(body.default_amount);
    const notes = optionalText(body.notes, 280);
    const reference = optionalText(body.reference, 120);
    const contactId = optionalUuid(body.contact_id);
    const fromAccountId = optionalUuid(body.from_account_id);
    const toAccountId = optionalUuid(body.to_account_id);
    const categoryId = optionalUuid(body.category_id);
    const archivedAt = optionalArchivedAt(body.archived_at);

    if (
        defaultAmount === undefined
        || notes === undefined
        || reference === undefined
        || contactId === undefined
        || fromAccountId === undefined
        || toAccountId === undefined
        || categoryId === undefined
        || archivedAt === undefined
    ) {
        return invalidFrequentData();
    }

    if (type === "transfer") {
        if (
            body.payment_method != null
            || categoryId !== null
            || contactId !== null
        ) {
            return invalidFrequentData();
        }

        if (body.default_status === "completed") {
            if (
                fromAccountId === null
                || toAccountId === null
                || fromAccountId === toAccountId
            ) {
                return invalidFrequentData();
            }
        } else if (
            fromAccountId !== null
            && toAccountId !== null
            && fromAccountId === toAccountId
        ) {
            return invalidFrequentData();
        }

        return {
            id: body.id,
            name: body.name.trim(),
            concept: body.concept.trim(),
            payment_method: null,
            default_amount: defaultAmount,
            reference,
            from_account_id: fromAccountId,
            to_account_id: toAccountId,
            contact_id: null,
            category_id: null,
            default_status: body.default_status,
            notes,
            archived_at: archivedAt,
        };
    }

    if (!isPaymentMethod(body.payment_method) || categoryId === null) {
        return invalidFrequentData();
    }

    if (type === "income") {
        if (fromAccountId !== null) {
            return invalidFrequentData();
        }
        if (body.default_status === "collected" && toAccountId === null) {
            return invalidFrequentData();
        }
    }

    if (type === "expense") {
        if (toAccountId !== null) {
            return invalidFrequentData();
        }
        if (body.default_status === "paid" && fromAccountId === null) {
            return invalidFrequentData();
        }
    }

    return {
        id: body.id,
        name: body.name.trim(),
        concept: body.concept.trim(),
        payment_method: body.payment_method,
        default_amount: defaultAmount,
        reference,
        from_account_id: fromAccountId,
        to_account_id: toAccountId,
        contact_id: contactId,
        category_id: categoryId,
        default_status: body.default_status,
        notes,
        archived_at: archivedAt,
    };
}

function mapFrequentDbError(error: { code?: string; message?: string }, fallback: string) {
    if (error.code === "42501") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    if (error.code === "23505") {
        return Response.json(
            { error: "Ya existe una transacción frecuente activa con ese nombre." },
            { status: 409 },
        );
    }

    if (error.code === "23514") {
        return invalidFrequentData();
    }

    return Response.json({ error: fallback }, { status: 500 });
}

export async function GET(request: NextRequest) {
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    if (!user) {
        return Response.json({ error: "No has iniciado sesión." }, { status: 401 });
    }

    const { membership, error: membershipError } = await getCurrentMembership(supabase, user.id);

    if (membershipError) {
        return Response.json(
            { error: "No se pudieron cargar las transacciones frecuentes." },
            { status: 500 },
        );
    }

    if (!membership) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    const financialSpaceId = membership.financial_space_id;
    const typeParam = request.nextUrl.searchParams.get("type");
    const includeArchived = request.nextUrl.searchParams.get("include_archived") === "true";

    if (typeParam !== null && !isFrequentType(typeParam)) {
        return invalidFrequentData();
    }

    let query = supabase
        .from("frequent_transactions")
        .select(`
            ${frequentTransactionColumns},
            category:categories(id, name),
            contact:contacts(id, name),
            from_account:financial_accounts!from_account_id(id, name),
            to_account:financial_accounts!to_account_id(id, name)
        `)
        .eq("financial_space_id", financialSpaceId)
        .order("name", { ascending: true });

    if (typeParam) {
        query = query.eq("type", typeParam);
    }

    if (!includeArchived) {
        query = query.is("archived_at", null);
    }

    const { data: frequentTransactions, error } = await query;

    if (error) {
        return Response.json(
            { error: "No se pudieron cargar las transacciones frecuentes." },
            { status: 500 },
        );
    }

    return Response.json({ frequentTransactions: frequentTransactions ?? [] }, { status: 200 });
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
        return Response.json(
            { error: "No se pudo registrar la transacción frecuente." },
            { status: 500 },
        );
    }

    if (!role || !financialSpaceId) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin" && role !== "member") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    let body: CreateFrequentTransactionBody;

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return Response.json({ error: "El cuerpo de la solicitud no es válido." }, { status: 400 });
        }

        body = payload as CreateFrequentTransactionBody;
    } catch {
        return Response.json({ error: "Solicitud inválida." }, { status: 400 });
    }

    const write = readFrequentWrite(body);
    if (write instanceof Response) return write;

    const { data: frequentTransaction, error } = await supabase
        .from("frequent_transactions")
        .insert({
            financial_space_id: financialSpaceId,
            name: write.name,
            type: write.type,
            concept: write.concept,
            payment_method: write.payment_method,
            default_amount: write.default_amount,
            reference: write.reference,
            from_account_id: write.from_account_id,
            to_account_id: write.to_account_id,
            contact_id: write.contact_id,
            category_id: write.category_id,
            default_status: write.default_status,
            notes: write.notes,
        })
        .select(frequentTransactionColumns)
        .single();

    if (error) {
        return mapFrequentDbError(error, "No se pudo registrar la transacción frecuente.");
    }

    return Response.json({ frequentTransaction }, { status: 201 });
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
        return Response.json(
            { error: "No se pudo editar la transacción frecuente." },
            { status: 500 },
        );
    }

    if (!role || !financialSpaceId) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin" && role !== "member") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    let body: UpdateFrequentTransactionBody;

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return Response.json({ error: "El cuerpo de la solicitud no es válido." }, { status: 400 });
        }

        body = payload as UpdateFrequentTransactionBody;
    } catch {
        return Response.json({ error: "Solicitud inválida." }, { status: 400 });
    }

    if (!isUuid(body.id)) {
        return invalidFrequentData();
    }

    const { data: existing, error: existingError } = await supabase
        .from("frequent_transactions")
        .select("id, type")
        .eq("id", body.id)
        .eq("financial_space_id", financialSpaceId)
        .maybeSingle();

    if (existingError) {
        return Response.json(
            { error: "No se pudo editar la transacción frecuente." },
            { status: 500 },
        );
    }

    if (!existing || !isFrequentType(existing.type)) {
        return Response.json(
            { error: "No encontramos esa transacción frecuente." },
            { status: 404 },
        );
    }

    const update = readFrequentUpdate(body, existing.type);
    if (update instanceof Response) return update;

    const { data: frequentTransaction, error } = await supabase
        .from("frequent_transactions")
        .update({
            name: update.name,
            concept: update.concept,
            payment_method: update.payment_method,
            default_amount: update.default_amount,
            reference: update.reference,
            from_account_id: update.from_account_id,
            to_account_id: update.to_account_id,
            contact_id: update.contact_id,
            category_id: update.category_id,
            default_status: update.default_status,
            notes: update.notes,
            archived_at: update.archived_at,
        })
        .eq("id", existing.id)
        .eq("financial_space_id", financialSpaceId)
        .select(frequentTransactionColumns)
        .single();

    if (error) {
        return mapFrequentDbError(error, "No se pudo editar la transacción frecuente.");
    }

    return Response.json({ frequentTransaction }, { status: 200 });
}
