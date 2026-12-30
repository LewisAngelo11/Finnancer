"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  ArrowRightLeftIcon,
  CalendarClock,
  HandCoins,
  BadgeDollarSign,
  BadgePercent,
  BarChart3,
  BookMarked,
  BookOpen,
  BookOpenText,
  ChevronDown,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  ListTree,
  NotebookPen,
  Percent,
  Receipt,
  Scale,
  Settings,
  Sparkles,
  Tags,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "../logo";

type NavChild = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};
type NavItem = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  children?: NavChild[];
};

const navPressClasses =
  "transition-[color,background-color,transform] duration-200 ease-out active:scale-[0.985] active:bg-overlay-strong active:text-foreground";

const navItems: NavItem[] = [
  { label: "Panel", icon: LayoutDashboard, href: "/app" },
  {
    label: "Transacciones",
    icon: ArrowLeftRight,
    children: [
      { label: "Ingresos", href: "/app/transacciones/ingresos", icon: ArrowUpRight },
      { label: "Gastos", href: "/app/transacciones/gastos", icon: ArrowDownRight },
      { label: "Transferencias", href: "/app/transacciones/transferencias", icon: ArrowRightLeftIcon }
    ],
  },
  {
    label: "Compromisos",
    icon: CalendarClock,
    children: [
      { label: "Por Cobrar", href: "/app/compromisos/por-cobrar", icon: HandCoins },
      { label: "Por Pagar", href: "/app/compromisos/por-pagar", icon: Wallet }
    ]
  },
  { label: "Facturación", icon: Receipt, href: "/app/facturacion" },
  {
    label: "Cuentas",
    icon: Wallet,
    children: [
      { label: "Mis Cuentas", href: "/app/cuentas", icon: Wallet },
      { label: "Conciliación Bancaria", href: "/app/cuentas/conciliacion-bancaria", icon: FileCheck2 },
    ],
  },
  { label: "Contactos", icon: Users, href: "/app/contactos" },
  { label: "Categorías", icon: Tags, href: "/app/categorias" },
  {
    label: "Contabilidad",
    icon: BookOpen,
    children: [
      { label: "Asientos contables", href: "/app/contabilidad/asientos", icon: NotebookPen },
      { label: "Libro diario", href: "/app/contabilidad/libro-diario", icon: BookOpenText },
      { label: "Libro mayor", href: "/app/contabilidad/libro-mayor", icon: BookMarked },
      { label: "Plan de cuentas", href: "/app/contabilidad/plan-de-cuentas", icon: ListTree },
      { label: "Balanza de comprobación", href: "/app/contabilidad/balanza", icon: Scale },
    ],
  },
  // {
  //   label: "Impuestos",
  //   icon: Percent,
  //   children: [
  //     { label: "Resumen fiscal", href: "/app/impuestos", icon: ClipboardList },
  //     { label: "IVA", href: "/app/impuestos/iva", icon: BadgePercent },
  //     { label: "ISR", href: "/app/impuestos/isr", icon: BadgeDollarSign },
  //     { label: "Declaraciones", href: "/app/impuestos/declaraciones", icon: FileCheck2 },
  //   ],
  // },
  { label: "Reportes", icon: BarChart3, href: "/app/reportes" },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) =>
      prev.includes(label)
        ? prev.filter((name) => name !== label)
        : [...prev, label]
    );
  };

  return (
    <>
      <div className="flex h-16 items-center px-4 border-b border-b-border">
        <Logo />
        <span className="ml-2 text-lg font-bold">Finnancer</span>
      </div>

      <nav className="py-6 px-4 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
        {navItems.map((item) => {
          if (item.children) {
            const hasActiveChild = item.children.some(
              (child) => child.href === pathname
            );
            const isOpen = openGroups.includes(item.label) || hasActiveChild;

            return (
              <div key={item.label}>
                <button
                  type="button"
                  onClick={() => toggleGroup(item.label)}
                  aria-expanded={isOpen}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${navPressClasses} ${
                    hasActiveChild
                      ? "text-foreground"
                      : "text-subtle hover:bg-overlay hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                  <ChevronDown
                    className={`ml-auto h-4 w-4 text-faint transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="ml-5.5 flex flex-col gap-0.5 border-l border-border pl-3.5">
                        {item.children.map((child) => {
                          const isActive = child.href === pathname;
                          const Icon = child.icon;
                          return (
                            <a
                              key={child.label}
                              href={child.href}
                              onClick={onNavigate}
                              className={`relative flex items-center gap-2.5 rounded-xl py-2 pr-3.5 text-sm ${navPressClasses} ${
                                isActive
                                  ? "bg-overlay-strong text-foreground"
                                  : "text-subtle hover:bg-overlay hover:text-foreground"
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className="absolute -left-3.5 top-1/2 h-px w-3.5 -translate-y-1/2 bg-border"
                              />
                              <Icon className="h-3.5 w-3.5 ml-2" />
                              {child.label}
                            </a>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          }

          const isActive = item.href === pathname;
          return (
            <a
              key={item.label}
              href={item.href ?? "#"}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${navPressClasses} ${
                isActive
                  ? "bg-overlay-strong text-foreground"
                  : "text-subtle hover:bg-overlay hover:text-foreground"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </a>
          );
        })}

        <div className="my-2 h-px w-full bg-border" />

        <a
          href="/app/ajustes"
          onClick={onNavigate}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${navPressClasses} ${
            pathname === "/app/ajustes"
              ? "bg-overlay-strong text-foreground"
              : "text-subtle hover:bg-overlay hover:text-foreground"
          }`}
        >
          <Settings className="h-4 w-4" />
          Ajustes
        </a>
      </nav>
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
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-surface-2 lg:flex">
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
              className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col border-r border-border bg-surface-2"
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar menú"
                className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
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
