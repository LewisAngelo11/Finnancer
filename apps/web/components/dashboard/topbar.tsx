"use client";

import { Bell, Menu, Search, Sparkles } from "lucide-react";
import { Logo } from "../logo";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/70 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-6 lg:px-8">
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Abrir menú"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-neutral-300 transition-colors hover:text-white"
          >
            <Menu className="h-4 w-4" />
          </button>
          <Logo />
        </div>

        <div className="hidden text-sm text-neutral-400 lg:block">
          Acme S.A. de C.V.
          <span className="mx-2 text-neutral-700">·</span>
          <span className="text-neutral-500">Cierre fiscal 2025</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-neutral-500 sm:flex">
            <Search className="h-4 w-4" />
            Buscar…
          </div>

          <span className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary md:flex">
            <Sparkles className="h-3 w-3" />
            Prueba Pro · 14 días
          </span>

          <button
            type="button"
            aria-label="Notificaciones"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-neutral-400 transition-colors hover:text-white"
          >
            <Bell className="h-4 w-4" />
          </button>

          <div className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-bold text-black">
            LA
          </div>
        </div>
      </div>
    </header>
  );
}