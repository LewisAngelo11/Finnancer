import { createClient } from "@/lib/supabase/server";

type SwitchFinancialSpaceBody = {
    financialSpaceId?: unknown;
};

export async function PATCH(request: Request) {
    const supabase = await createClient();

    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    if (!user) {
        return Response.json(
            { error: "No autorizado." },
            { status: 401 },
        );
    }

    let body: SwitchFinancialSpaceBody;

    try {
        body = await request.json();
    } catch {
        return Response.json(
            { error: "La solicitud no es válida." },
            { status: 400 },
        );
    }

    if (typeof body.financialSpaceId !== "string") {
        return Response.json(
            { error: "Espacio financiero no válido." },
            { status: 400 },
        );
    }

    // Validar que el usuario pertenezca al espacio.
    const { data: membership, error: membershipError } = await supabase
        .from("financial_space_memberships")
        .select("financial_space_id, role")
        .eq("user_id", user.id)
        .eq("financial_space_id", body.financialSpaceId)
        .maybeSingle();

    if (membershipError) {
        return Response.json(
            { error: "No pudimos validar tu acceso." },
            { status: 500 },
        );
    }

    if (!membership) {
        return Response.json(
            { error: "No tienes acceso a este espacio financiero." },
            { status: 403 },
        );
    }

    // Actualizar el espacio financiero activo.
    const { error: updateError } = await supabase
        .from("profiles")
        .update({
            active_financial_space_id: membership.financial_space_id,
        })
        .eq("id", user.id);

    if (updateError) {
        return Response.json(
            { error: "No pudimos cambiar el espacio financiero." },
            { status: 500 },
        );
    }

    return Response.json({
        success: true,
    });
}