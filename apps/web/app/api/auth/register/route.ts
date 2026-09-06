import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  let body: { name?: string; email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  // Limpia los datos del frontend
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password;
  
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Correo inválido." }, { status: 400 });
  }

  if (!password || password.length < 8) {
    return Response.json(
      { error: "La contraseña debe tener al menos 8 caracteres." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name || email.split("@")[0],
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already registered")) {
      return Response.json(
        { error: "Ya existe una cuenta con este correo." },
        { status: 409 },
      );
    }
    return Response.json({ error: error.message }, { status: 400 });
  }

  if (!data.session) {
    return Response.json(
      {
        needsEmailConfirmation: true,
        message: "Revisa tu correo para confirmar tu cuenta.",
      },
      { status: 201 },
    );
  }

  return Response.json(
    {
      needsEmailConfirmation: false,
      user: {
        id: data.user?.id,
        email: data.user?.email,
        name: data.user?.user_metadata?.name ?? null,
      },
    },
    { status: 201 },
  );
}