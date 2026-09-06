"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  LayoutDashboard,
  Percent,
  Receipt,
  Settings,
  Sparkles,
  TrendingDown,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "../logo";

const navItems = [
  { label: "Panel", icon: LayoutDashboard, href: "/app" },
  { label: "Facturación", icon: Receipt },
  { label: "Cuentas", icon: Wallet },
  { label: "Gastos", icon: TrendingDown },
  { label: "Impuestos", icon: Percent },
  { label: "Reportes", icon: BarChart3 },
  { label: "Ajustes", icon: Settings, href: "/app/ajustes" },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      <div className="flex h-14 items-center px-2">
        <Logo />
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const isActive = item.href === pathname;
          return (
            <a
              key={item.label}
              href={item.href ?? "#"}
              onClick={onNavigate}
              aria-disabled={!item.href}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-overlay-strong text-foreground"
                  : "text-subtle hover:bg-overlay hover:text-foreground"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
              {!item.href && (
                <span className="ml-auto text-[10px] uppercase tracking-wide text-faint">
                  pronto
                </span>
              )}
            </a>
          );
        })}
      </nav>

<div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            Prueba Pro
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Finaliza en 14 días</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-overlay-strong">
            <div className="h-full w-2/3 rounded-full bg-primary" />
          </div>
          <button
            type="button"
            className="mt-3 w-full rounded-full bg-button py-2 text-xs font-semibold text-button-foreground transition-colors hover:bg-button-hover"
          >
          Subir a Pro
        </button>
      </div>
    </>
  );
}

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-surface-2 p-5 lg:flex">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-background/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col border-r border-border bg-surface-2 p-5"
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar menú"
                className="absolute right-4 top-5 grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent onNavigate={onClose} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}