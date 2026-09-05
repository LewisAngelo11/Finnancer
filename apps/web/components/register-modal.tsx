"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, Sparkles, User } from "lucide-react";
import { AuthModalShell } from "./auth-modal-shell";
import { SocialAuth } from "./social-auth";
import { Logo } from "./logo";

type RegisterModalProps = {
  open: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
};

export function RegisterModal({
  open,
  onClose,
  onSwitchToLogin,
}: RegisterModalProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <AuthModalShell open={open} onClose={onClose}>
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

      <form className="mt-7 space-y-5" onSubmit={(event) => event.preventDefault()}>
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

        <button
          type="submit"
          className="btn-glow group flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 font-semibold text-black transition-colors hover:bg-neutral-200"
        >
          Crear cuenta y empezar la prueba
          <Sparkles className="h-4 w-4 text-primary" />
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