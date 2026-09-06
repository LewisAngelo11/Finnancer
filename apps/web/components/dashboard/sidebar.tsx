"use client";

import { AnimatePresence, motion } from "motion/react";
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
  { label: "Panel", icon: LayoutDashboard, active: true },
  { label: "Facturación", icon: Receipt },
  { label: "Cuentas", icon: Wallet },
  { label: "Gastos", icon: TrendingDown },
  { label: "Impuestos", icon: Percent },
  { label: "Reportes", icon: BarChart3 },
  { label: "Ajustes", icon: Settings },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex h-14 items-center px-2">
        <Logo />
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1">
        {navItems.map((item) => (
          <a
            key={item.label}
            href="#"
            onClick={onNavigate}
            aria-disabled={!item.active}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              item.active
                ? "bg-white/10 text-white"
                : "text-neutral-500 hover:bg-white/5 hover:text-white"
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
            {!item.active && (
              <span className="ml-auto text-[10px] uppercase tracking-wide text-neutral-600">
                pronto
              </span>
            )}
          </a>
        ))}
      </nav>

      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Sparkles className="h-4 w-4 text-primary" />
          Prueba Pro
        </div>
        <p className="mt-1 text-xs text-neutral-400">Finaliza en 14 días</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 rounded-full bg-primary" />
        </div>
        <button
          type="button"
          className="mt-3 w-full rounded-full bg-white py-2 text-xs font-semibold text-black transition-colors hover:bg-neutral-200"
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
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/10 bg-[#0c0c0c] p-5 lg:flex">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col border-r border-white/10 bg-[#0c0c0c] p-5"
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar menú"
                className="absolute right-4 top-5 grid h-9 w-9 place-items-center rounded-full border border-white/10 text-neutral-400 transition-colors hover:text-white"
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