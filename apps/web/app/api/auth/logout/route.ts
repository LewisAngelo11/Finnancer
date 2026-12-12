import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut({ scope: "local" });

  if (error) {
    return Response.json(
      { error: "No se pudo cerrar la sesión." },
      { status: 500 },
    );
  }

  return Response.json({ message: "Sesión cerrada." });
}