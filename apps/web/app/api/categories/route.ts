import { createClient } from "@/lib/supabase/server";
import { error } from "console";
import { NextRequest } from "next/server";

type CreateCategoryBody = {
    name: unknown;
    description?: unknown;
    type: unknown;
    financial_space_id?: unknown;
};

type UpdateCategoryBody = {
    id?: unknown;
    name?: unknown;
    description: unknown;
    type: unknown;
    financial_space_id: unknown;
}

type CategoryType = "income" | "expense";

const categoryColumns = "id, financial_space_id, name, description, type, archived_at, created_at";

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

function isCategoryName(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0 && value.trim().length <= 120;
}

function isCategoryType(value: unknown): value is CategoryType {
    return value === "income" || value === "expense";
}

function optionalText(value: unknown) {
    if (value === undefined || value === null) return null;
    if (typeof value !== "string") return undefined;

    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
}

type CategoryWrite = {
    name: string;
    description: string | null;
    type: CategoryType;
};

type CategoryUpdate = {
    id?: string;
    name?: string;
    description: string | null;
    type: CategoryType;
}

function readCategoryWrite(body: CreateCategoryBody): CategoryWrite | Response {
    const description = optionalText(body.description);

    if (body.financial_space_id === null) {
        return Response.json({ error: "No puedes crear una categoría global." }, { status: 403 });
    }

    if (!isCategoryName(body.name) || !isCategoryType(body.type)) {
        return Response.json({ error: "Datos de la categoría no válidos." }, { status: 400 });
    }

    if (description === undefined || (description !== null && description.length > 280)) {
        return Response.json({ error: "Datos de la categoría no válidos." }, { status: 400 });
    }

    return {
        name: body.name.trim(),
        description,
        type: body.type,
    };
}

function readCategoryUpdate(body: UpdateCategoryBody): CategoryUpdate | Response {
    const description = optionalText(body.description);
    
    if (typeof body.id !== "string") {
        return Response.json({ error: "Datos de la categoría no válidos." }, { status: 400 });
    }

    if (body.financial_space_id === null) {
        return Response.json({ error: "No puedes crear una categoría global." }, { status: 403 });
    }

    if (!isCategoryName(body.name) || !isCategoryType(body.type)) {
        return Response.json({ error: "Datos de la categoría no válidos." }, { status: 400 });
    }

    if (description === undefined || (description !== null && description.length > 280)) {
        return Response.json({ error: "Datos de la categoría no válidos." }, { status: 400 });
    }

    return {
        id: body.id,
        name: body.name.trim(),
        description,
        type: body.type,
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
        return Response.json({ error: "No se pudieron cargar las categorías." }, { status: 500 });
    }

    if (!membership) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    const spaceId = membership.financial_space_id;

    if (!/^[0-9a-f-]{36}$/i.test(spaceId)) {
        return Response.json({ error: "No se pudieron cargar las categorías." }, { status: 500 });
    }

    const { data: categories, error: categoriesError } = await supabase
        .from("categories")
        .select(categoryColumns)
        .or(`financial_space_id.is.null,financial_space_id.eq.${spaceId}`)
        .order("name", { ascending: true });

    if (categoriesError) {
        return Response.json({ error: "No se pudieron cargar las categorías." }, { status: 500 });
    }

    return Response.json({ categories: categories ?? [] }, { status: 200 });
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
        return Response.json({ error: "No se pudo registrar la categoría." }, { status: 500 });
    }

    if (!role || !financialSpaceId) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    let body: CreateCategoryBody;

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return Response.json({ error: "El cuerpo de la solicitud no es válido." }, { status: 400 });
        }

        body = payload as CreateCategoryBody;
    } catch {
        return Response.json({ error: "Solicitud inválida." }, { status: 400 });
    }

    const write = readCategoryWrite(body);

    if (write instanceof Response) return write;

    const { data: category, error: categoryError } = await supabase
        .from("categories")
        .insert({
            financial_space_id: financialSpaceId,
            name: write.name,
            description: write.description,
            type: write.type,
        })
        .select(categoryColumns)
        .single();

    if (categoryError) {
        if (categoryError.code === "23505") {
            return Response.json(
                { error: "Ya existe una categoría activa de ese tipo con ese nombre en tu espacio." },
                { status: 409 },
            );
        }

        if (categoryError.code === "42501") {
            return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
        }

        if (categoryError.code === "23514") {
            return Response.json({ error: "Datos de la categoría no válidos." }, { status: 400 });
        }

        return Response.json({ error: "No se pudo registrar la categoría." }, { status: 500 });
    }

    return Response.json({ category }, { status: 201 });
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
        return Response.json({ error: "No tienes membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin") {
        return Response.json({ error: "No tienes permisos suficientes" }, { status: 403 });
    }

    let body: UpdateCategoryBody;

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload) ) {
            return Response.json({ error: "El cuerpo de la solicitud no es válido." }, { status: 400 });
        }

        body = payload as UpdateCategoryBody;
    } catch {
        return Response.json({ error: "Solicitud inválida" }, { status: 400 });
    }

    const { data: existing, error: existingError } = await supabase
        .from("categories")
        .select("id, type")
        .eq("id", body.id)
        .eq("financial_space_id", financialSpaceId)
        .is("archived_at", null)
        .maybeSingle();

    if (existingError) {
        return Response.json({ error: "No se pudo actualizar la categoría" }, { status: 500 });
    }

    if (!existing) {
        return Response.json({ error: "No encontramos esa categoría." }, { status: 404 })
    }

    const update = readCategoryUpdate(body);

    if (update instanceof Response) return update;

    const { data: category, error: categoryError } = await supabase
        .from("categories")
        .update({
            name: update.name,
            description: update.description,
        })
        .eq("id", update.id)
        .eq("type", update.type)
        .select(categoryColumns)
        .single();

    if (categoryError) {
        if (categoryError.code === "23505") {
            return Response.json(
                { error: "Ya tienes una categoría con ese nombre." },
                { status: 409 }
            );
        }

        console.log(categoryError);
        return Response.json({ error: "No se pudo actualizar la categoría" }, { status: 500 });
    }

    return Response.json({ category }, { status: 200 });
} 