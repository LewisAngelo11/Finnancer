"use client";

import { AnimatePresence, motion } from "motion/react";
import { LogIn, LogOut, Settings } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCurrentUser } from "@/lib/use-current-user";
import { clearSessionActive } from "@/lib/session";
import { logout } from "@/lib/services/auth";
import { Skeleton } from "@/components/ui/skeleton";

export function UserMenu() {
  const { user, loading } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "•";

  function handleLogout() {
    void (async () => {
      try {
        await logout();
      } finally {
        clearSessionActive();
        setOpen(false);
        router.replace("/");
        router.refresh();
      }
    })();
  }

  return (
    <div ref={ref} className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.div
            key="user-loading"
            role="status"
            aria-label="Cargando usuario"
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.15 }}
          >
            <Skeleton width={36} height={36} radius="50%" />
          </motion.div>
        ) : (
          <motion.button
            key="user-avatar"
            type="button"
            aria-label="Menú de usuario"
            aria-expanded={open}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={() => setOpen((value) => !value)}
            className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-bold text-black transition-transform hover:scale-105"
          >
            {initials}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!loading && open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
          >
            <div className="border-b border-overlay px-4 py-3">
              <p className="truncate text-sm font-semibold text-foreground">
                {user?.name ?? "Tu cuenta"}
              </p>
              <p className="truncate text-xs text-subtle">
                {user?.email ?? "Sin sesión iniciada"}
              </p>
            </div>
            <div className="p-1.5">
              {user ? (
                <>
                  <a
                    href="/app/ajustes"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground"
                  >
                    <Settings className="h-4 w-4" />
                    Perfil y ajustes
                  </a>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground"
                >
                  <LogIn className="h-4 w-4" />
                  Iniciar sesión
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
