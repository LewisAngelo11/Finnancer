"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

type AuthModalShellProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function AuthModalShell({ open, onClose, children }: AuthModalShellProps) {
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
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-title"
          className="fixed inset-0 z-999 flex flex-col sm:grid sm:place-items-center sm:p-4"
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
            <div className="relative flex h-full w-full flex-col overflow-y-auto border border-white/10 bg-black/60 p-6 shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8)] backdrop-blur-md sm:block sm:h-auto sm:overflow-visible sm:rounded-3xl sm:p-9">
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
                {children}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}