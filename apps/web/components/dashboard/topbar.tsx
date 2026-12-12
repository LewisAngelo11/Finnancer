"use client";

import { Bell, Menu, Sparkles } from "lucide-react";
import { Logo } from "../logo";
import { UserMenu } from "./user-menu";
import { getCurrentFinancialSpace, type FinancialSpace } from "@/lib/services/financial-spaces";
import { useEffect, useRef, useState } from "react";
import { Skeleton } from "../ui/skeleton";
import { AnimatePresence, motion } from "motion/react";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const [financialSpace, setFinancialSpace] = useState<FinancialSpace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const getFinancialSpace = async () => {
      try {
        setLoading(true);
        setError(null);
        const financialSpace = await getCurrentFinancialSpace();
        setFinancialSpace(financialSpace);
      } catch (error) {
        setFinancialSpace(null);
        setError(
          error instanceof Error
            ? error.message
            : "No pudimos cargar el espacio financiero"
        );
      } finally {
        setLoading(false);
      }
    };

    getFinancialSpace();
  }, []);

  useEffect(() => {
    if (!notificationsOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        notificationsRef.current
        && !notificationsRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setNotificationsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notificationsOpen]);

  const spaceLabel = error
    ? error
    : financialSpace
      ? `Espacio actual: ${financialSpace.name}`
      : "No pudimos cargar el espacio financiero";

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-6 lg:px-8">
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Abrir menú"
            className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
          >
            <Menu className="h-4 w-4" />
          </button>
          <Logo />
        </div>

        <div className="hidden h-5 min-w-50 items-center lg:flex">
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.div
                key="financial-space-loading"
                role="status"
                aria-label="Cargando espacio financiero"
                className="flex h-5 items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
              >
                <Skeleton width={200} height={20} radius={6} />
              </motion.div>
            ) : (
              <motion.p
                key={error ? "financial-space-error" : "financial-space-ready"}
                className={`flex h-5 items-center text-sm leading-none ${
                  error ? "text-red-400" : "text-muted-foreground"
                }`}
                role={error ? "alert" : undefined}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
              >
                {spaceLabel}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary md:flex">
            <Sparkles className="h-3 w-3" />
            Plan personal
          </span>

          <div ref={notificationsRef} className="relative">
            <button
              type="button"
              aria-label="Notificaciones"
              aria-expanded={notificationsOpen}
              aria-haspopup="dialog"
              onClick={() => setNotificationsOpen((open) => !open)}
              className={`grid h-9 w-9 place-items-center rounded-full border transition-[color,background-color,border-color] ${
                notificationsOpen
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-border hover:bg-overlay hover:text-foreground"
              }`}
            >
              <Bell className="h-4 w-4" />
            </button>

            <AnimatePresence>
              {notificationsOpen ? (
                <motion.div
                  role="dialog"
                  aria-label="Notificaciones"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute right-0 top-12 z-50 w-72 overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
                >
                  <div className="border-b border-border px-4 py-3">
                    <p className="text-sm font-semibold text-foreground">
                      Notificaciones
                    </p>
                  </div>
                  <div className="px-4 py-5 text-center">
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Bell className="h-4 w-4" />
                    </span>
                    <p className="mt-3 text-sm font-medium text-foreground">
                      Pronto estarán disponibles
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-subtle">
                      Las notificaciones se habilitarán en una próxima
                      actualización.
                    </p>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <UserMenu />
        </div>
      </div>
    </header>
  );
}
