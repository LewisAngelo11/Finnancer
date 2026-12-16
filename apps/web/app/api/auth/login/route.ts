import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase();
  const password = body.password;

  if (!email || !password) {
    return Response.json(
      { error: "Ingresa tu correo y contraseña." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error?.status === 429 || error?.code === "over_request_rate_limit") {
    return Response.json(
      {
        error: "Demasiados intentos de inicio de sesión. Espera un momento y vuelve a intentarlo.",
      },
      { status: 429 },
    );
  }

  if (error) {
    return Response.json(
      { error: "Correo o contraseña incorrectos." },
      { status: 401 },
    );
  }

  return Response.json({
    user: {
      id: data.user.id,
      email: data.user.email,
      name: data.user.user_metadata?.name ?? null,
    },
  });
}
