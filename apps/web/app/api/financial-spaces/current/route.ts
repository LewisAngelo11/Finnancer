import { createClient } from "@/lib/supabase/server";

type FinancialSpaceType = "personal" | "business";

type UpdateFinancialSpaceBody = {
  id?: unknown;
  name?: unknown;
  type?: unknown;
  password?: unknown;
};

function isFinancialSpaceType(value: unknown): value is FinancialSpaceType {
  return value === "personal" || value === "business";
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

  const { data: financialSpace, error: spaceError } = await supabase
    .from("financial_spaces")
    .select("id, name, type")
    .eq("id", membership.financial_space_id)
    .single();

  if (spaceError) {
    return Response.json(
      { error: "No pudimos cargar tu espacio financiero." },
      { status: 500 },
    );
  }

  return Response.json({
    financialSpace: { ...financialSpace, role: membership.role },
  });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();
  const user = authData.user;

  if (!user || !user.email) {
    return Response.json({ error: "No autorizado." }, { status: 401 });
  }

  let body: UpdateFinancialSpaceBody;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "La solicitud no es válida." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (
    typeof body.id !== "string" ||
    name.length === 0 ||
    name.length > 80 ||
    !isFinancialSpaceType(body.type) ||
    typeof body.password !== "string" ||
    body.password.length === 0
  ) {
    return Response.json(
      { error: "Completa el nombre, el tipo y tu contraseña actual." },
      { status: 400 },
    );
  }

  const { data: membership, error: membershipError } = await supabase
    .from("financial_space_memberships")
    .select("role")
    .eq("financial_space_id", body.id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError) {
    return Response.json(
      { error: "No pudimos validar tus permisos." },
      { status: 500 },
    );
  }

  if (membership?.role !== "owner") {
    return Response.json(
      { error: "Solo el propietario puede editar este espacio financiero." },
      { status: 403 },
    );
  }

  const { error: passwordError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: body.password,
  });

  if (passwordError) {
    return Response.json(
      { error: "La contraseña actual es incorrecta." },
      { status: 400 },
    );
  }

  const { data: financialSpace, error: updateError } = await supabase
    .from("financial_spaces")
    .update({ name, type: body.type })
    .eq("id", body.id)
    .select("id, name, type")
    .single();

  if (updateError) {
    return Response.json(
      { error: "No pudimos actualizar el espacio financiero." },
      { status: 500 },
    );
  }

  return Response.json({
    financialSpace: { ...financialSpace, role: membership.role },
  });
}
