import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

type bodyCreateAccount = {
    financial_space_id: unknown;
    name: unknown;
    institution?: unknown;
    type: unknown;
    currency: unknown;
    last_four?: unknown;
    opening_balance: unknown;
    opening_balance_date: unknown;
};

type FinancialAccountType = "bank" | "cash" | "savings" | "other";

type Currency = "MXN";

// Obtener la membresía actual del espacio financiero
async function getCurrentMembership(
    supabase: Awaited<ReturnType<typeof createClient>>,
    userId: string
) {
    const { data, error } = await supabase
        .from("financial_space_memberships")
        .select("financial_space_id, role")
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle()

    return { membership: data, error };
}

// Obtener todas las cuentas financieras con su slado actual
async function getAccountBalances(
    supabase: Awaited<ReturnType<typeof createClient>>,
    financialSpaceId: string
) {
    const { data, error } = await supabase
        .from("account_balances")
        .select(`
            id:account_id,
            name,
            institution,
            type,
            last_four,
            currency,
            opening_balance,
            opening_balance_date,
            current_balance,
            total_inflows,
            total_outflows,
            net_flow,
            created_at
        `)
        .eq("financial_space_id", financialSpaceId)
        .is("archived_at", null)
        .order("created_at", { ascending: true });

    return { accounts: data, error };
}

function isCorrectName(name: unknown): name is string {
    return typeof name === "string" && name.trim().length > 0 && name.trim().length <= 80;
}

function isCorrectInstitution(institution: unknown): institution is string {
    return typeof institution === "string" && 
    institution.trim().length > 0 && institution.trim().length <= 80;
}

function isCurrency(currency: unknown): currency is Currency {
    return typeof currency === "string" && currency === "MXN";
}

function isValidType(type: unknown): type is FinancialAccountType {
    return typeof type === "string" && ["bank", "cash", "savings", "other"].includes(type);
}

function isValidFourDigits(value: unknown): value is string {
    return typeof value === "string" && /^\d{4}$/.test(value);
}

function isMoneyAmount(value: unknown): value is number {
    if (typeof value !== "number" || !Number.isFinite(value)) return false;
    if (Math.abs(value) >= 1_000_000_000_000) return false;

    return Math.abs(value * 100 - Math.round(value * 100)) < 0.001;
}

function isRealDate(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return date.getUTCFullYear() === year
        && date.getUTCMonth() === month - 1
        && date.getUTCDate() === day;
}

function todayInMexico() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Mazatlan",
    }).format(new Date());
}

export async function GET() {
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    if (!user) {
        return Response.json({ error: "No has iniciado sesión." }, { status: 401 });
    }

    const { membership, error: membershipError } = await getCurrentMembership(
        supabase,
        user.id
    );

    if (membershipError) {
        return Response.json({ error: membershipError.message ?? "Error desconocido" }, { status: 500 });
    }

    if (!membership) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    const { accounts, error: accountsError } = await getAccountBalances(
        supabase,
        membership.financial_space_id
    );

    if (accountsError) {
        return Response.json({ error: accountsError.message ?? "No se pudo obtener tus cuentas." }, { status: 500 });
    }

    return Response.json({ accountsCurrentBalance: accounts }, { status: 200 });
}

export async function POST(request: NextRequest) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    let body: bodyCreateAccount;

    if (!data.user) {
        return Response.json({ error: "No has iniciado sesión." }, { status: 401 });
    }

    const currentMembership = await getCurrentMembership(supabase, data.user.id);
    const role = currentMembership.membership?.role;

    if (!role) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return Response.json({ error: "El cuerpo de la solicitud no es válido." }, { status: 400 });
        }

        body = payload as bodyCreateAccount;
    } catch (error) {
        return Response.json({ error: "Solicitud inválida."}, { status: 400 });
    }

    const financialSpaceId = currentMembership.membership?.financial_space_id;
    if (!financialSpaceId) {
        return Response.json({ error: "No se pudo determinar el espacio financiero." }, { status: 400 });
    }

    // Validar los datos de la cuenta
    if (!isCorrectName(body.name)
        || !isCurrency(body.currency)
        || !isValidType(body.type)
        || !isMoneyAmount(body.opening_balance)
        || !isRealDate(body.opening_balance_date)
    ) {
        return Response.json({ error: "Datos de la cuenta no válidos." }, { status: 400 });
    }

    if (body.type === "cash" && body.opening_balance < 0) {
        return Response.json({ error: "El efectivo no puede tener un saldo negativo." }, { status: 400 });
    }

    if (body.opening_balance_date > todayInMexico()) {
        return Response.json({ error: "La fecha del saldo no puede ser futura." }, { status: 400 });
    }

    let institutionName: string | null = null;

    if (body.type !== "cash" && body.institution != null && body.institution !== "") {
        if (!isCorrectInstitution(body.institution)) {
            return Response.json({ error: "La institución no es válida." }, { status: 400 });
        }

        institutionName = body.institution.trim();
    }

    let lastFour: string | null = null;

    if (body.type === "bank" || body.type === "savings") {
        if (body.last_four != null && body.last_four !== "") {
            if (!isValidFourDigits(body.last_four)) {
                return Response.json({ error: "La terminación debe contener cuatro dígitos." }, { status: 400 });
            }

            lastFour = body.last_four;
        }
    }

    // Crear la cuenta
    const { data: account, error: accountError } = await supabase
        .from("financial_accounts")
        .insert([
            {
                financial_space_id: financialSpaceId,
                name: body.name.trim(),
                institution: institutionName,
                currency: body.currency,
                type: body.type,
                last_four: lastFour,
                opening_balance: body.opening_balance,
                opening_balance_date: body.opening_balance_date,
            },
        ])
        .select()
        .single();

    if (accountError) {
        if (accountError.code === "23505") {
            return Response.json(
                { error: "Ya tienes una cuenta activa con ese nombre." },
                { status: 409 }
            );
        }

        return Response.json({ error: "Error al registrar la cuenta." }, { status: 500 });
    }

    return Response.json({ account }, { status: 201 });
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

    if (!role || !financialSpaceId) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    let body: {
        id?: unknown;
        name?: unknown;
        institution?: unknown;
        last_four?: unknown;
        opening_balance?: unknown;
        opening_balance_date?: unknown;
    };

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return Response.json({ error: "El cuerpo de la solicitud no es válido." }, { status: 400 });
        }

        body = payload;
    } catch {
        return Response.json({ error: "Solicitud inválida." }, { status: 400 });
    }

    if (typeof body.id !== "string") {
        return Response.json({ error: "Datos de la cuenta no válidos." }, { status: 400 });
    }

    const { data: existing, error: existingError } = await supabase
        .from("financial_accounts")
        .select("id, type")
        .eq("id", body.id)
        .eq("financial_space_id", financialSpaceId)
        .is("archived_at", null)
        .maybeSingle();

    if (existingError) {
        return Response.json({ error: "No se pudo actualizar la cuenta." }, { status: 500 });
    }

    if (!existing) {
        return Response.json({ error: "No encontramos esa cuenta." }, { status: 404 });
    }

    if (!isCorrectName(body.name) || !isMoneyAmount(body.opening_balance) || !isRealDate(body.opening_balance_date)) {
        return Response.json({ error: "Datos de la cuenta no válidos." }, { status: 400 });
    }

    if (existing.type === "cash" && body.opening_balance < 0) {
        return Response.json({ error: "El efectivo no puede tener un saldo negativo." }, { status: 400 });
    }

    if (body.opening_balance_date > todayInMexico()) {
        return Response.json({ error: "La fecha del saldo no puede ser futura." }, { status: 400 });
    }

    const institution = existing.type === "cash" || typeof body.institution !== "string"
        ? null
        : body.institution.trim() || null;

    if (institution !== null && institution.length > 80) {
        return Response.json({ error: "Datos de la cuenta no válidos." }, { status: 400 });
    }

    let lastFour: string | null = null;

    if (existing.type === "bank" || existing.type === "savings") {
        if (typeof body.last_four === "string" && body.last_four.length > 0) {
            if (!isValidFourDigits(body.last_four)) {
                return Response.json({ error: "Datos de la cuenta no válidos." }, { status: 400 });
            }

            lastFour = body.last_four;
        }
    }

    const { data: account, error: accountError } = await supabase
        .from("financial_accounts")
        .update({
            name: body.name.trim(),
            institution,
            last_four: lastFour,
            opening_balance: body.opening_balance,
            opening_balance_date: body.opening_balance_date,
        })
        .eq("id", existing.id)
        .select("id, name, opening_balance, opening_balance_date, type, institution, last_four, currency, created_at")
        .single();

    if (accountError) {
        if (accountError.code === "23505") {
            return Response.json(
                { error: "Ya tienes una cuenta activa con ese nombre." },
                { status: 409 },
            );
        }

        return Response.json({ error: "No se pudo actualizar la cuenta." }, { status: 500 });
    }

    return Response.json({ account }, { status: 200 });
}