"use client";

import { Archive, Eye, MoreHorizontal, Pencil, Tags } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Skeleton } from "@/components/ui/skeleton";

import type { Categoria, TipoCategoria } from "./category-form-dialog";

function TipoBadge({ tipo }: { tipo: TipoCategoria }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        tipo === "Ingreso"
          ? "bg-primary/10 text-primary ring-1 ring-primary/25"
          : "bg-overlay-strong text-muted-foreground"
      }`}
    >
      {tipo}
    </span>
  );
}

function CategoryMenu({
  categoryName,
  opensUp = false,
  open,
  onOpenChange,
  onView,
  onEdit,
  onArchive,
}: {
  categoryName: string;
  opensUp?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onView: () => void;
  onEdit: () => void;
  onArchive: () => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState({
    top: 0,
    bottom: 0,
    right: 0,
  });

  const toggleMenu = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    const portalRoot = document.getElementById("app-portal-root");

    if (!rect) return 

    setPosition({
      top: rect.top,
      bottom: window.innerHeight - rect.bottom,
      right: window.innerWidth - rect.right,
    });

    setPortalRoot(portalRoot);
    onOpenChange(!open);
  };

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (
        !buttonRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        onOpenChange(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
        buttonRef.current?.focus();
      }
    }

    function close() {
      onOpenChange(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open, onOpenChange]);

  const actions = [
    { label: "Ver categoría", icon: Eye, onSelect: onView },
    { label: "Editar", icon: Pencil, onSelect: onEdit },
    { label: "Archivar", icon: Archive, onSelect: onArchive, danger: true },
  ];

  return (
    <>
      <button
        type="button"
        ref={buttonRef}
        aria-label={`Acciones de ${categoryName}`}
        aria-expanded={open}
        onClick={toggleMenu}
        className="grid h-8 w-8 place-items-center rounded-lg text-faint transition-colors hover:bg-overlay hover:text-foreground"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {portalRoot && createPortal(
        <div
          ref={menuRef}
          className="pointer-events-none fixed z-50 w-44"
          style={{
            top: opensUp ? undefined : position.top,
            bottom: opensUp ? position.bottom : undefined,
            right: position.right,
          }}
        >
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.5,
                  y: opensUp ? 8 : -8
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0
                }}
                exit={{
                  opacity: 0,
                  scale: 0.5,
                  y: opensUp ? 8 : -8
                }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 30
                }}
                style={{
                  transformOrigin: opensUp
                    ? "bottom right" 
                    : "top right"
                }}
                className="pointer-events-auto rounded-xl border border-border bg-surface p-1.5 shadow-2xl"
              >
                {actions.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      action.onSelect();
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-overlay ${
                      action.danger
                        ? "text-red-400"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <action.icon className="h-4 w-4" />
                    {action.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>,
        portalRoot
      )}
    </>
  );
}

export function CategoriesTable({
  categorias,
  loading = false,
  onView,
  onEdit,
  onArchive,
}: {
  categorias: Categoria[];
  loading?: boolean;
  onView: (categoria: Categoria) => void;
  onEdit: (categoria: Categoria) => void;
  onArchive: (categoria: Categoria) => void;
}) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const fade = { duration: reduceMotion ? 0 : 0.22, ease: "easeOut" as const };

  return (
    <div
      className="mt-6 min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface"
      aria-busy={loading}
    >
      <div className="flex items-center justify-between gap-3 p-4">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold">
          <Tags className="h-4 w-4 text-primary" />
          Categorías personalizadas
        </h2>
        {loading ? <span className="sr-only">Cargando categorías</span> : null}
        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.span
              key="count-skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
            >
              <Skeleton width={72} height={12} radius={6} />
            </motion.span>
          ) : (
            <motion.span
              key="count"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
              className="text-xs text-muted-foreground"
            >
              {categorias.length} {categorias.length === 1 ? "categoría" : "categorías"}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="max-w-full max-h-80 overflow-x-auto">
        <table className="w-full min-w-140 text-left text-sm">
          <thead>
            <tr className="border-t border-border text-xs font-medium uppercase tracking-wide text-faint">
              <th className="px-5 py-3 font-medium">Nombre</th>
              <th className="px-5 py-3 font-medium">Descripción</th>
              <th className="px-5 py-3 font-medium">Tipo</th>
              <th className="px-3 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.tbody
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
                className="divide-y divide-border"
              >
              {Array.from({ length: 3 }, (_, index) => (
                <tr key={index}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Skeleton width={36} height={36} radius={12} />
                      <Skeleton width={128} height={14} />
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Skeleton width={220} height={14} />
                  </td>
                  <td className="px-5 py-3.5">
                    <Skeleton width={72} height={24} radius={999} />
                  </td>
                  <td className="px-3 py-3.5">
                    <Skeleton width={32} height={32} radius={8} />
                  </td>
                </tr>
              ))}
              </motion.tbody>
            ) : (
              <motion.tbody
                key="ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
                className="divide-y divide-border"
              >
            {categorias.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-sm text-subtle">
                  Aún no tienes categorías personalizadas.
                </td>
              </tr>
            ) : categorias.map((categoria, index) => (
              <tr
                key={categoria.id ?? categoria.nombre}
                className="transition-colors hover:bg-overlay-soft"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Tags className="h-4 w-4" />
                    </span>
                    <span className="whitespace-nowrap font-medium text-foreground">
                      {categoria.nombre}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">
                  {categoria.descripcion || <span className="text-faint">—</span>}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5">
                  <TipoBadge tipo={categoria.tipo} />
                </td>
                <td className="px-3 py-3.5">
                  <CategoryMenu
                    categoryName={categoria.nombre}
                    opensUp={index > 0 || categorias.length - 1 === index}
                    open={openMenu === (categoria.id ?? categoria.nombre)}
                    onOpenChange={(open) => setOpenMenu(open ? (categoria.id ?? categoria.nombre) : null)}
                    onView={() => onView(categoria)}
                    onEdit={() => onEdit(categoria)}
                    onArchive={() => onArchive(categoria)}
                  />
                </td>
              </tr>
            ))}
              </motion.tbody>
            )}
          </AnimatePresence>
        </table>
      </div>
    </div>
  );
}
