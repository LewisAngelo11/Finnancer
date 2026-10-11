"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { ThemeProvider, useTheme, type Theme } from "../theme-provider";

function Shell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme } = useTheme();

  return (
    <div className={`app-theme ${theme} min-h-screen bg-background text-foreground`}>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="lg:pl-60">
        <Topbar onMenuClick={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-7xl px-6 pb-16 pt-8 lg:px-8">
          {children}
        </main>
      </div>
      
      {/* Contenedor para los portales */}
      <div id="app-portal-root" />
    </div>
  );
}

export function AppShell({
  children,
  initialTheme = "dark",
}: {
  children: ReactNode;
  initialTheme?: Theme;
}) {
  return (
    <ThemeProvider initialTheme={initialTheme}>
      <Shell>{children}</Shell>
    </ThemeProvider>
  );
}
