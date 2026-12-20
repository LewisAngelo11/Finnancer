import { isCategoryType, type CreateCategoryInput } from "@/lib/services/categories";
import { createClient } from "@/lib/supabase/server";

const categoryColumns = "id, financial_space_id, name, description, type, archived_at, created_at";
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function failure(error: string, status: number) {
  return Response.json({ error }, { status });
}

async function getCategoryContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return failure("No has iniciado sesión.", 401);

  const { data: membership, error } = await supabase
    .from("financial_space_memberships")
    .select("financial_space_id, role")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) return failure("No se pudo consultar tu espacio financiero.", 500);
  if (!membership) return failure("No tienes una membresía activa.", 403);

  const spaceId: string = membership.financial_space_id;
  if (!uuid.test(spaceId)) return failure("Espacio financiero no válido.", 500);

  return {
    supabase,
    spaceId,
    canManage: membership.role === "owner" || membership.role === "admin",
  };
}

async function readWriteRequest(request: Request) {
  const context = await getCategoryContext();
  if (context instanceof Response) return context;
  if (!context.canManage) return failure("No tienes permisos suficientes.", 403);

  const payload: unknown = await request.json().catch(() => null);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return failure("El cuerpo de la solicitud no es válido.", 400);
  }

  const body = payload as Record<string, unknown>;
  // El cliente puede indicar el espacio en el que abrió el formulario, nunca elegir otro.
  if ("financial_space_id" in body && body.financial_space_id !== context.spaceId) {
    return failure("El espacio no coincide con tu espacio actual. Recarga la página.", 403);
  }

  return { ...context, body };
}

function readFields(body: Record<string, unknown>): CreateCategoryInput | Response {
  const { name, description, type } = body;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 120) {
    return failure("El nombre debe tener entre 1 y 120 caracteres.", 400);
  }
  if (!isCategoryType(type)) return failure("Elige Ingreso o Gasto.", 400);
  if (description != null && (typeof description !== "string" || description.trim().length > 280)) {
    return failure("La descripción debe tener como máximo 280 caracteres.", 400);
  }

  return { name: name.trim(), description: description?.trim() || null, type };
}

function writeError(error: { code: string }) {
  switch (error.code) {
    case "23505":
      return failure("Ya existe una categoría activa de ese tipo con ese nombre en tu espacio.", 409);
    case "42501":
      return failure("No tienes permisos suficientes.", 403);
    case "23514":
      return failure("Datos de la categoría no válidos.", 400);
    default:
      return failure("No se pudo guardar la categoría.", 500);
  }
}

export async function GET() {
  const context = await getCategoryContext();
  if (context instanceof Response) return context;
  const { supabase, spaceId, canManage } = context;

  const { data, error } = await supabase
    .from("categories")
    .select(categoryColumns)
    .or(`financial_space_id.is.null,financial_space_id.eq.${spaceId}`)
    .order("name")
    .order("id");

  if (error) return failure("No se pudieron cargar las categorías.", 500);
  return Response.json({ categories: data ?? [], financialSpaceId: spaceId, canManage });
}

export async function POST(request: Request) {
  const context = await readWriteRequest(request);
  if (context instanceof Response) return context;
  const { supabase, spaceId, body } = context;
  const fields = readFields(body);
  if (fields instanceof Response) return fields;

  const { data: category, error } = await supabase
    .from("categories")
    .insert({ financial_space_id: spaceId, ...fields })
    .select(categoryColumns)
    .single();

  if (error) return writeError(error);
  return Response.json({ category }, { status: 201 });
}

export async function PATCH(request: Request) {
  const context = await readWriteRequest(request);
  if (context instanceof Response) return context;
  const { supabase, spaceId, body } = context;
  const { id, action } = body;
  if (typeof id !== "string" || !uuid.test(id)) return failure("Categoría no válida.", 400);

  let changes: { name: string; description: string | null } | { archived_at: string | null };
  if (action === "archive" || action === "restore") {
    changes = { archived_at: action === "archive" ? new Date().toISOString() : null };
  } else if (action === undefined) {
    const fields = readFields(body);
    if (fields instanceof Response) return fields;
    changes = { name: fields.name, description: fields.description };
  } else {
    return failure("Acción no válida.", 400);
  }

  // Verificar espacio, estado y tipo en la propia escritura evita cambios entre consultas.
  let query = supabase.from("categories").update(changes)
    .eq("id", id)
    .eq("financial_space_id", spaceId);

  query = action === "restore" ? query.not("archived_at", "is", null) : query.is("archived_at", null);
  if (action === undefined) query = query.eq("type", body.type);

  const { data: category, error } = await query.select(categoryColumns).maybeSingle();

  if (error) return writeError(error);
  if (!category) return failure("No se encontró una categoría editable con esos datos.", 404);
  
  return Response.json({ category });
}
