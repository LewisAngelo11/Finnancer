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

// Obtener todas las cuentas financieras
async function getAllActiveFinancialAccounts(
    supabase: Awaited<ReturnType<typeof createClient>>,
    financial_space_id: string
) {
    const { data, error } = await supabase
        .from("financial_accounts")
        .select("id, name, opening_balance, type, institution, last_four, currency")
        .eq("financial_space_id", financial_space_id)
        .is("archived_at", null)
        .order("created_at", { ascending: true })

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

function isValidOpeningBalance(opening_balance: unknown): opening_balance is number {
    return typeof opening_balance === "number" && opening_balance >= 0;
}

function isValidOpeningDate(opening_date: unknown): opening_date is string {
    return typeof opening_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(opening_date);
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

    const { accounts, error: accountsError } = await getAllActiveFinancialAccounts(
        supabase,
        membership.financial_space_id
    );

    if (accountsError) {
        return Response.json({ error: accountsError.message ?? "No se pudo obtener tus cuentas." }, { status: 500 });
    }

    // Mock data
    const incomes = 0;
    const expenses = 0;

    const accountsCurrentBalance = accounts?.map(a => ({
        ...a,
        current_balance: a.opening_balance + incomes - expenses
    }))

    return Response.json({ accountsCurrentBalance }, { status: 200 });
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
        || !isValidOpeningBalance(body.opening_balance)
        || !isValidOpeningDate(body.opening_balance_date)
        || body.currency !== "MXN"
    ) {
        return Response.json({ error: "Datos de la cuenta no válidos." }, { status: 400 });
    }

    const institutionName = body.institution ? body.institution : null

    const getLastFour = body.type === "bank"
        ? body.last_four
        : body.type === "savings"
            ? body.last_four
            : null;

    // Crear la cuenta
    const { data: account, error: accountError } = await supabase
        .from("financial_accounts")
        .insert([
            {
                financial_space_id: financialSpaceId,
                name: body.name,
                institution: institutionName,
                currency: body.currency,
                type: body.type,
                last_four: getLastFour,
                opening_balance: body.opening_balance,
                opening_balance_date: body.opening_balance_date,
            },
        ])
        .single();

    if (accountError) {
        return Response.json({ error: accountError.message ?? "Error al registrar la cuenta" }, { status: 500 });
    }

    return Response.json({ account }, { status: 201 });
}