"use client";

import { Bell, Menu, Sparkles } from "lucide-react";
import { Logo } from "../logo";
import { UserMenu } from "./user-menu";
import { getCurrentFinancialSpace, type FinancialSpace } from "@/lib/services/financial-spaces";
import { useState, useEffect } from "react";
import { Skeleton } from "../ui/skeleton";
import { AnimatePresence, motion } from "motion/react";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const [financialSpace, setFinancialSpace] = useState<FinancialSpace | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

          <button
            type="button"
            aria-label="Notificaciones"
            className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
          >
            <Bell className="h-4 w-4" />
          </button>

          <UserMenu />
        </div>
      </div>
    </header>
  );
}
