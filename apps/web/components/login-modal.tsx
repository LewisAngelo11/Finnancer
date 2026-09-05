"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  X,
} from "lucide-react";
import { Logo } from "./logo";

type LoginModalProps = {
  open: boolean;
  onClose: () => void;
};

export function LoginModal({ open, onClose }: LoginModalProps) {
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="login-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-title"
          className="fixed inset-0 z-[999] flex flex-col sm:grid sm:place-items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.6, y: -48, transformOrigin: "top center" }}
            animate={{ opacity: 1, scale: 1, y: 0, transformOrigin: "top center" }}
            exit={{ opacity: 0, scale: 0.6, y: -48, transformOrigin: "top center" }}
            transition={{ type: "spring", stiffness: 300, damping: 26, mass: 0.9 }}
            className="relative h-full w-full sm:h-auto sm:max-w-md"
          >
            <div className="relative flex h-full w-full flex-col overflow-y-auto border border-white/10 bg-black/60 p-6 shadow-[0_40px_120px_-20px_rgb(0_0_0_/_0.8)] backdrop-blur-md sm:block sm:h-auto sm:overflow-visible sm:rounded-3xl sm:p-9">
              <div className="bg-grid-dark pointer-events-none absolute inset-0 opacity-40" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/10 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative flex flex-1 flex-col justify-center sm:block">
                <div className="flex justify-center">
                  <Logo />
                </div>
                <h2
                  id="login-title"
                  className="mt-6 text-center font-display text-2xl font-bold tracking-tight text-white"
                >
                  Bienvenido de nuevo
                </h2>
                <p className="mt-2 text-center text-sm text-neutral-400">
                  Inicia sesión para seguir con tu contabilidad al día.
                </p>

                <form
                  className="mt-8 space-y-5"
                  onSubmit={(event) => event.preventDefault()}
                >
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
                        defaultChecked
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

                  <button
                    type="submit"
                    className="btn-glow group flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 font-semibold text-black transition-colors hover:bg-neutral-200"
                  >
                    Iniciar sesión
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </form>

                <div className="mt-6 flex items-center gap-3 text-xs text-neutral-600">
                  <span className="h-px flex-1 bg-white/10" />
                  o continúa con
                  <span className="h-px flex-1 bg-white/10" />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/5"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Google
                  </button>
                  <button
                    type="button"
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/5"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zm3.135-2.883c.844-1.027 1.415-2.449 1.26-3.863-1.22.039-2.688.805-3.561 1.82-.783.9-1.469 2.34-1.286 3.71 1.352.105 2.728-.677 3.587-1.667z" />
                    </svg>
                    Apple
                  </button>
                </div>

                <p className="mt-7 text-center text-sm text-neutral-400">
                  ¿Aún no tienes cuenta?{" "}
                  <a
                    href="#"
                    className="font-semibold text-white transition-colors hover:text-primary"
                  >
                    Crea una gratis
                  </a>
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}