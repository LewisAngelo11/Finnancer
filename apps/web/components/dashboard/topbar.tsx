"use client";

import { Bell, Menu, Search, Sparkles } from "lucide-react";
import { Logo } from "../logo";
import { UserMenu } from "./user-menu";

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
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

<div className="hidden text-sm text-muted-foreground lg:block">
            Acme S.A. de C.V.
            <span className="mx-2 text-border">·</span>
            <span className="text-subtle">Cierre fiscal 2025</span>
          </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-border bg-overlay px-3.5 py-2 text-sm text-subtle sm:flex">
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