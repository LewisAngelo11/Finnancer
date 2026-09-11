"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { AuthModalShell, type ModalOrigin } from "./auth-modal-shell";
import { SocialAuth } from "./social-auth";
import { Logo } from "./logo";
import { markSessionActive } from "@/lib/session";

type RegisterModalProps = {
  open: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
  origin?: ModalOrigin | null;
};

export function RegisterModal({
  open,
  onClose,
  onSwitchToLogin,
  origin,
}: RegisterModalProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error ?? "No se pudo crear la cuenta. Inténtalo de nuevo.");
        return;
      }

      if (data.needsEmailConfirmation) {
        setConfirmationSent(email);
        return;
      }

      markSessionActive();
      router.replace("/onboarding");
    } catch {
      setError("No se pudo conectar con el servidor. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  {/* Render confirmation message */}
  if (confirmationSent) {
    return (
<AuthModalShell open={open} onClose={onClose} origin={origin}>
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="mt-10 flex flex-col items-center text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-primary/15 text-primary">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h2
            id="auth-title"
            className="mt-6 font-display text-2xl font-bold tracking-tight text-white"
          >
            Revisa tu correo
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            Enviamos un enlace de confirmación a{" "}
            <span className="font-semibold text-white">{confirmationSent}</span>.
            Abre el correo para activar tu cuenta.
          </p>
          <button
            type="button"
            onClick={() => {
              setConfirmationSent(null);
              onClose();
            }}
            className="btn-glow mt-8 w-full rounded-full bg-white py-3 font-semibold text-black transition-colors hover:bg-neutral-200"
          >
            Entendido
          </button>
        </div>
      </AuthModalShell>
    );
  }

  return (
    <AuthModalShell open={open} onClose={onClose} origin={origin}>
      <div className="flex justify-center">
        <Logo />
      </div>

      <h2
        id="auth-title"
        className="mt-6 text-center font-display text-2xl font-bold tracking-tight text-white"
      >
        Crea tu cuenta
      </h2>
      <p className="mt-2 text-center text-sm text-neutral-400">
        Empieza tu prueba Pro gratis de 14 días, sin tarjeta.
      </p>

      <div className="mt-4 flex justify-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="h-3 w-3" />
          14 días Pro gratis · Sin tarjeta
        </span>
      </div>

      <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label
            htmlFor="register-name"
            className="mb-2 block text-xs font-medium uppercase tracking-wider text-neutral-400"
          >
            Nombre
          </label>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 transition-colors focus-within:border-primary/50">
            <User className="h-4 w-4 shrink-0 text-neutral-500" />
            <input
              id="register-name"
              type="text"
              required
              autoComplete="name"
              placeholder="Tu nombre"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-neutral-600"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-2 block text-xs font-medium uppercase tracking-wider text-neutral-400"
          >
            Correo electrónico
          </label>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 transition-colors focus-within:border-primary/50">
            <Mail className="h-4 w-4 shrink-0 text-neutral-500" />
            <input
              id="register-email"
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
            htmlFor="register-password"
            className="mb-2 block text-xs font-medium uppercase tracking-wider text-neutral-400"
          >
            Contraseña
          </label>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 transition-colors focus-within:border-primary/50">
            <Lock className="h-4 w-4 shrink-0 text-neutral-500" />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              minLength={8}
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
              Creando cuenta…
            </>
          ) : (
            <>
              Crear cuenta y empezar la prueba
              <Sparkles className="h-4 w-4 text-primary" />
            </>
          )}
        </button>
      </form>

      <SocialAuth label="o regístrate con" />

      <p className="mt-7 text-center text-sm text-neutral-400">
        ¿Ya tienes cuenta?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-semibold text-white transition-colors hover:text-primary"
        >
          Inicia sesión
        </button>
      </p>
    </AuthModalShell>
  );
}