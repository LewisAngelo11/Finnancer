import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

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

async function getAccountById(
    supabase: Awaited<ReturnType<typeof createClient>>,
    financialSpaceId: string,
    accountId: string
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
            created_at,
            archived_at
        `)
        .eq("financial_space_id", financialSpaceId)
        .eq("account_id", accountId)
        .maybeSingle();

    return { account: data, error };
}

async function getRecentAccountTransactions(
    supabase: Awaited<ReturnType<typeof createClient>>,
    financialSpaceId: string,
    accountId: string
) {
    const { data, error } = await supabase
        .from("transactions")
        .select(`
            id,
            type,
            concept,
            amount,
            status,
            occurred_at,
            from_account_id,
            to_account_id,
            category:categories(id, name)
        `)
        .eq("financial_space_id", financialSpaceId)
        .or(`from_account_id.eq.${accountId},to_account_id.eq.${accountId}`)
        .in("status", ["collected", "paid", "completed"])
        .lte("occurred_at", new Date().toISOString())
        .order("occurred_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(10);

    return { transactions: data, error };
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ accountId: string }> }
) {
    const { accountId } = await params;

    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    if (!user) {
        return Response.json(
            { error: "No has iniciado sesión." },
            { status: 401 }
        );
    }

    // Validar el identificador de la cuenta.
    const isValidId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(accountId);

    if (!isValidId) {
        return Response.json(
            { error: "El identificador de la cuenta no es válido." },
            { status: 400 }
        );
    }

    // Obtener la membresía.
    const { membership, error: membershipError } = await getCurrentMembership(supabase, user.id);

    if (membershipError) {
        return Response.json(
            { error: "No se pudo obtener la membresía." },
            { status: 500 }
        );
    }

    if (!membership) {
        return Response.json(
            { error: "No tienes una membresía activa." },
            { status: 403 }
        );
    }

    const financialSpaceId = membership.financial_space_id;

    // Consultar la cuenta y sus movimientos.
    const [accountResult, transactionsResult] = await Promise.all([
        getAccountById(supabase, financialSpaceId, accountId),
        getRecentAccountTransactions(supabase, financialSpaceId, accountId)
    ]);

    if (accountResult.error) {
        return Response.json(
            { error: "No se pudo obtener la cuenta." },
            { status: 500 }
        );
    }

    if (!accountResult.account) {
        return Response.json(
            { error: "No encontramos esa cuenta." },
            { status: 404 }
        );
    }

    if (transactionsResult.error) {
        return Response.json(
            { error: "No se pudieron obtener los movimientos." },
            { status: 500 }
        );
    }

    return Response.json(
        {
            account: accountResult.account,
            recentTransactions: transactionsResult.transactions
        },
        { status: 200 }
    );
}