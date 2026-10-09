"use client";

import { useState, type FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { AuthModalShell, type ModalOrigin } from "./auth-modal-shell";
import { SocialAuth } from "./social-auth";
import { Logo } from "./logo";
import { markSessionActive } from "@/lib/session";

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
  onSwitchToRegister: () => void;
  origin?: ModalOrigin | null;
};

export function LoginModal({
  open,
  onClose,
  onSwitchToRegister,
  origin,
}: LoginModalProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error ?? "No se pudo iniciar sesión. Inténtalo de nuevo.");
        return;
      }

      markSessionActive();
      
      if (rememberMe) {
        localStorage.setItem("email", email);
      } else {
        localStorage.removeItem("email");
      }

      router.replace("/app");
    } catch {
      setError("No se pudo conectar con el servidor. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const savedEmail = localStorage.getItem("email");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  return (
    <AuthModalShell open={open} onClose={onClose} origin={origin}>
      <div className="flex justify-center">
        <Logo />
      </div>

      <h2
        id="auth-title"
        className="mt-6 text-center font-display text-2xl font-bold tracking-tight text-white"
      >
        Bienvenido de nuevo
      </h2>
      <p className="mt-2 text-center text-sm text-neutral-400">
        Inicia sesión para seguir con tu contabilidad al día.
      </p>

      <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-xs font-medium uppercase tracking-wider text-neutral-400"
          >
            Correo electrónico
          </label>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 transition-colors focus-within:border-primary/50">
            <Mail className="h-4 w-4 shrink-0 text-neutral-500" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="tucorreo@empresa.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-neutral-600"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-xs font-medium uppercase tracking-wider text-neutral-400"
          >
            Contraseña
          </label>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 transition-colors focus-within:border-primary/50">
            <Lock className="h-4 w-4 shrink-0 text-neutral-500" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="••••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-neutral-600"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="shrink-0 text-neutral-500 transition-colors hover:text-white"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-neutral-400">
            <input
              type="checkbox"
              className="h-4 w-4 rounded accent-primary"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            Recordarme
          </label>
          <a
            href="#"
            className="font-medium text-white transition-colors hover:text-primary"
          >
            ¿Olvidaste tu contraseña?
          </a>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-glow group flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 font-semibold text-black transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Iniciando sesión…
            </>
          ) : (
            <>
              Iniciar sesión
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      <SocialAuth />

      <p className="mt-7 text-center text-sm text-neutral-400">
        ¿Aún no tienes cuenta?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-semibold text-white transition-colors hover:text-primary"
        >
          Crea una gratis
        </button>
      </p>
    </AuthModalShell>
  );
}