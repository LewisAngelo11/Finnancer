import { createClient } from "@/lib/supabase/server";
import { getCurrentMembership } from "@/lib/financial-space/server";

export async function GET() {
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    if (!user) {
        return Response.json({ error: "No autorizado." }, { status: 401 });
    }

    const { membership, error: membershipError } = await getCurrentMembership(
        supabase,
        user.id,
    );

    if (membershipError) {
        return Response.json(
            { error: "No pudimos cargar tu espacio financiero." },
            { status: 500 },
        );
    }

    if (!membership) {
        return Response.json({ financialSpace: null });
    }

    const { data: financialSpaces, error: spaceError } = await supabase
        .from("financial_space_memberships")
        .select(`
            role,
            financial_spaces (
                id,
                name,
                type
            )
        `)
        .eq("user_id", user.id);

    if (spaceError) {
        return Response.json(
        { error: "No pudimos cargar los espacios financieros." },
        { status: 500 },
        );
    }

    return Response.json({ financialSpaces });
}