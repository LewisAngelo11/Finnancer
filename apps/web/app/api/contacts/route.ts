import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

type CreateContactBody = {
    name: unknown;
    person_type?: unknown;
    kind: unknown;
    email?: unknown;
    phone?: unknown;
    rfc?: unknown;
};

type ContactPersonType = "individual" | "organization";
type ContactKind = "client" | "supplier" | "both";

const contactColumns = "id, name, person_type, kind, email, phone, rfc, status, created_at";

export async function GET() {
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;

    if (!user) {
        return Response.json({ error: "No has iniciado sesión." }, { status: 401 });
    }

    const { membership, error: membershipError } = await getCurrentMembership(supabase, user.id);

    if (membershipError) {
        return Response.json({ error: "No se pudieron cargar los contactos." }, { status: 500 });
    }

    if (!membership) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    const { data: contacts, error: contactsError } = await supabase
        .from("contacts")
        .select(contactColumns)
        .eq("financial_space_id", membership.financial_space_id)
        .order("name", { ascending: true });

    if (contactsError) {
        return Response.json({ error: "No se pudieron cargar los contactos." }, { status: 500 });
    }

    return Response.json({ contacts: contacts ?? [] }, { status: 200 });
}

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

function isContactName(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0 && value.trim().length <= 120;
}

function isPersonType(value: unknown): value is ContactPersonType | null {
    return value === null || value === "individual" || value === "organization";
}

function isContactKind(value: unknown): value is ContactKind {
    return value === "client" || value === "supplier" || value === "both";
}

function optionalText(value: unknown) {
    if (value === undefined || value === null) return null;
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    return trimmed.length === 0 ? null : trimmed;
}

function isEmail(value: string) {
    return value.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isPhone(value: string) {
    return value.length <= 40;
}

function isRfc(value: string, personType: ContactPersonType | null) {
    if (!/^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/.test(value)) return false;
    if (personType === "organization") return value.length === 12;
    if (personType === "individual") return value.length === 13;
    return value.length === 12 || value.length === 13;
}

function isUuid(value: unknown): value is string {
    return typeof value === "string"
        && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

type ContactWrite = {
    name: string;
    person_type: ContactPersonType | null;
    kind: ContactKind;
    email: string | null;
    phone: string | null;
    rfc: string | null;
};

function readContactWrite(body: CreateContactBody): ContactWrite | Response {
    const personType = body.person_type === "" ? null : body.person_type ?? null;
    const email = optionalText(body.email);
    const phone = optionalText(body.phone);
    const rfcValue = optionalText(body.rfc);
    const rfc = typeof rfcValue === "string" ? rfcValue.toLocaleUpperCase("es") : rfcValue;

    if (!isContactName(body.name) || !isPersonType(personType) || !isContactKind(body.kind)) {
        return Response.json({ error: "Datos del contacto no válidos." }, { status: 400 });
    }

    if (email === undefined || (email !== null && !isEmail(email))) {
        return Response.json({ error: "Escribe un correo válido." }, { status: 400 });
    }

    if (phone === undefined || (phone !== null && !isPhone(phone))) {
        return Response.json({ error: "Datos del contacto no válidos." }, { status: 400 });
    }

    if (rfc === undefined || (rfc !== null && !isRfc(rfc, personType))) {
        return Response.json({ error: "El RFC no es válido." }, { status: 400 });
    }

    return {
        name: body.name.trim(),
        person_type: personType,
        kind: body.kind,
        email,
        phone,
        rfc,
    };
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
        return Response.json({ error: "No se pudo registrar el contacto." }, { status: 500 });
    }

    if (!role || !financialSpaceId) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    let body: CreateContactBody;

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return Response.json({ error: "El cuerpo de la solicitud no es válido." }, { status: 400 });
        }

        body = payload as CreateContactBody;
    } catch {
        return Response.json({ error: "Solicitud inválida." }, { status: 400 });
    }

    const write = readContactWrite(body);

    if (write instanceof Response) return write;

    const { data: contact, error: contactError } = await supabase
        .from("contacts")
        .insert({
            financial_space_id: financialSpaceId,
            name: write.name,
            person_type: write.person_type,
            kind: write.kind,
            email: write.email,
            phone: write.phone,
            rfc: write.rfc,
        })
        .select(contactColumns)
        .single();

    if (contactError) {
        if (contactError.code === "23505") {
            return Response.json(
                { error: "Ya existe un contacto activo con ese RFC." },
                { status: 409 },
            );
        }

        if (contactError.code === "23514") {
            return Response.json({ error: "Datos del contacto no válidos." }, { status: 400 });
        }

        return Response.json({ error: "No se pudo registrar el contacto." }, { status: 500 });
    }

    return Response.json({ contact }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
    const supabase = await createClient();
    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
        return Response.json({ error: "No has iniciado sesión." }, { status: 401 });
    }

    const currentMembership = await getCurrentMembership(supabase, authData.user.id);
    const role = currentMembership.membership?.role;
    const financialSpaceId = currentMembership.membership?.financial_space_id;

    if (currentMembership.error) {
        return Response.json({ error: "No se pudo editar el contacto." }, { status: 500 });
    }

    if (!role || !financialSpaceId) {
        return Response.json({ error: "No tienes una membresía activa." }, { status: 403 });
    }

    if (role !== "owner" && role !== "admin") {
        return Response.json({ error: "No tienes permisos suficientes." }, { status: 403 });
    }

    let body: CreateContactBody & { id?: unknown };

    try {
        const payload: unknown = await request.json();

        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            return Response.json({ error: "El cuerpo de la solicitud no es válido." }, { status: 400 });
        }

        body = payload as CreateContactBody & { id?: unknown };
    } catch {
        return Response.json({ error: "Solicitud inválida." }, { status: 400 });
    }

    if (!isUuid(body.id)) {
        return Response.json({ error: "Datos del contacto no válidos." }, { status: 400 });
    }

    const { data: existing, error: existingError } = await supabase
        .from("contacts")
        .select("id")
        .eq("id", body.id)
        .eq("financial_space_id", financialSpaceId)
        .maybeSingle();

    if (existingError) {
        return Response.json({ error: "No se pudo editar el contacto." }, { status: 500 });
    }

    if (!existing) {
        return Response.json({ error: "No encontramos ese contacto." }, { status: 404 });
    }

    const write = readContactWrite(body);

    if (write instanceof Response) return write;

    // El id solo identifica la fila. El espacio, el estado y la auditoría no se escriben.
    const { data: contact, error: contactError } = await supabase
        .from("contacts")
        .update({
            name: write.name,
            person_type: write.person_type,
            kind: write.kind,
            email: write.email,
            phone: write.phone,
            rfc: write.rfc,
        })
        .eq("id", existing.id)
        .eq("financial_space_id", financialSpaceId)
        .select(contactColumns)
        .single();

    if (contactError) {
        if (contactError.code === "23505") {
            return Response.json(
                { error: "Ya existe un contacto activo con ese RFC." },
                { status: 409 },
            );
        }

        if (contactError.code === "23514") {
            return Response.json({ error: "Datos del contacto no válidos." }, { status: 400 });
        }

        return Response.json({ error: "No se pudo editar el contacto." }, { status: 500 });
    }

    return Response.json({ contact }, { status: 200 });
}
