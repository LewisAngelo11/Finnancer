"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

export type ModalOrigin = {
  x: number;
  y: number;
  width: number;
  height: number;
  // The button that opened the modal. The GSAP shell hides it while the
  // modal is open and shows it again when the modal shrinks back.
  element?: HTMLElement | null;
};

export function modalOriginFromElement(element: HTMLElement): ModalOrigin {
  const rect = element.getBoundingClientRect();
  return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, element };
}

type AuthModalShellProps = {
  open: boolean;
  onClose: () => void;
  origin?: ModalOrigin | null;
  children: ReactNode;
};

export function AuthModalShell({
  open,
  onClose,
  origin,
  children,
}: AuthModalShellProps) {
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

  // Distancia del centro del botón al centro del viewport, en el espacio
  // del panel (que está centrado). Al aplicarla junto a un scale pequeño,
  // el panel parece "salir" de la posición exacta del botón.
  const viewportCenterX = window.innerWidth / 2;
  const viewportCenterY = window.innerHeight / 2;
  const originX = origin ? origin.x + origin.width / 2 : null;
  const originY = origin ? origin.y + origin.height / 2 : null;

  const fromOrigin = {
    x: originX !== null ? originX - viewportCenterX : 0,
    y: originY !== null ? originY - viewportCenterY : 0,
  };

  const panelInitial = origin
    ? { opacity: 1, scale: 0.1, x: fromOrigin.x, y: fromOrigin.y }
    : { opacity: 1, scale: 0.92, y: 16 };

  const panelExit = origin
    ? { opacity: 1, scale: 0.1, x: fromOrigin.x * 0.85, y: fromOrigin.y * 0.85 }
    : { opacity: 1, scale: 0.95, y: 8 };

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
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />

          {origin && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute"
              style={{ left: originX!, top: originY! }}
              initial={{ width: origin.width, height: origin.height, x: "-50%", y: "-50%", scale: 1, opacity: 0.55 }}
              animate={{ width: 320, height: 320, x: "-50%", y: "-50%", scale: 1.8, opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="h-full w-full rounded-full bg-primary/15" />
            </motion.div>
          )}

          <motion.div
            initial={panelInitial}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={panelExit}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-full w-full sm:h-auto sm:max-w-md lg:max-w-xl"
            style={{ transformOrigin: "50% 50%" }}
          >
            <div className="relative flex h-full w-full flex-col overflow-y-auto border border-white/10 bg-black/60 p-6 shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8)] backdrop-blur-md sm:block sm:h-auto sm:overflow-visible sm:rounded-3xl sm:p-9 lg:px-12 lg:py-12">
              <div className="bg-grid-dark pointer-events-none absolute inset-0 opacity-40" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/10 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="relative flex flex-1 flex-col justify-center sm:mx-auto sm:block sm:w-full sm:max-w-94">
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