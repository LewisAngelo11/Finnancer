import { createClient } from "@/lib/supabase/server";

type FinancialSpaceType = "personal" | "business";

function isFinancialSpaceType(value: unknown): value is FinancialSpaceType {
    return value === "personal" || value === "business";
}

// Aún no funciona, ya que llama a una función de Supabase que aún no ha sido creada
export async function POST(request: Request) {
    const supabase = await createClient();

    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    if (!user) {
        return Response.json(
            { error: "No autorizado." },
            { status: 401 },
        );
    }

    let body: {
        name?: unknown;
        type?: unknown;
    };

    try {
        body = await request.json();
    } catch {
        return Response.json(
        { error: "La solicitud no es válida." },
        { status: 400 },
        );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (name.length === 0 || name.length > 80 || !isFinancialSpaceType(body.type)) {
        return Response.json(
            { error: "Completa un nombre y un tipo de espacio válido." },
            { status: 400 },
        );
    }

    const { data: financialSpace, error } = await supabase.rpc(
        "create_financial_space",
        {
            space_name: name,
            space_type: body.type,
        },
    );

    console.log(error);

    if (error) {
        return Response.json(
            { error: "No pudimos crear tu espacio financiero." },
            { status: 500 },
        );
    }

    return Response.json(
        { financialSpace },
        { status: 201 },
    );
}