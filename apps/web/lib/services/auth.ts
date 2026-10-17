import type { User } from "@/lib/user";
import { apiRequest } from "@/lib/services/api";

export function login(input: { email: string; password: string }) {
  return apiRequest<{ user: User }>(
    "/api/auth/login",
    { method: "POST", body: input },
    "No se pudo iniciar sesión. Inténtalo de nuevo.",
  );
}

export function register(input: { name: string; email: string; password: string }) {
  return apiRequest<{ needsEmailConfirmation?: boolean }>(
    "/api/auth/register",
    { method: "POST", body: input },
    "No se pudo crear la cuenta. Inténtalo de nuevo.",
  );
}

export function logout() {
  return apiRequest<{ message: string }>(
    "/api/auth/logout",
    { method: "POST" },
    "No se pudo cerrar la sesión.",
  );
}

export async function getCurrentUser() {
  const data = await apiRequest<{ user: User | null }>(
    "/api/auth/me",
    { cache: "no-store" },
    "No se pudo cargar la sesión.",
  );

  return data.user ?? null;
}
