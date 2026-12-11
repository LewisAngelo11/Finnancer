"use client";

import { Archive, Eye, Pencil, Tags } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Skeleton } from "@/components/ui/skeleton";
import { RowActionsMenu } from "./row-actions-menu";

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

export function CategoriesTable({
  categorias,
  loading = false,
  onView,
  onEdit,
  onArchive,
}: {
  categorias: Categoria[];
  loading?: boolean;
  onView: (categoria: Categoria, trigger: HTMLElement) => void;
  onEdit: (categoria: Categoria, trigger: HTMLElement) => void;
  onArchive: (categoria: Categoria) => void;
}) {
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

      <div className="max-h-80 max-w-full overflow-x-auto">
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
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-sm text-subtle"
                    >
                      Aún no tienes categorías personalizadas.
                    </td>
                  </tr>
                ) : (
                  categorias.map((categoria, index) => (
                    <tr
                      key={categoria.id ?? categoria.nombre}
                      role="button"
                      tabIndex={0}
                      aria-label={`Ver categoría ${categoria.nombre}`}
                      onClick={(event) =>
                        onView(categoria, event.currentTarget)
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onView(categoria, event.currentTarget);
                        }
                      }}
                      className="cursor-pointer transition-colors hover:bg-overlay-soft"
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
                        {categoria.descripcion || (
                          <span className="text-faint">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <TipoBadge tipo={categoria.tipo} />
                      </td>
                      <td
                        className="px-3 py-3.5"
                        onClick={(event) => event.stopPropagation()}
                        onKeyDown={(event) => event.stopPropagation()}
                      >
                        <RowActionsMenu
                          buttonLabel={`Acciones de ${categoria.nombre}`}
                          opensUp={
                            index > 0 || categorias.length - 1 === index
                          }
                          actions={[
                            {
                              label: "Ver categoría",
                              icon: Eye,
                              onSelect: (trigger) => onView(categoria, trigger),
                            },
                            {
                              label: "Editar",
                              icon: Pencil,
                              onSelect: (trigger) => onEdit(categoria, trigger),
                            },
                            {
                              label: "Archivar",
                              icon: Archive,
                              danger: true,
                              onSelect: () => onArchive(categoria),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </motion.tbody>
            )}
          </AnimatePresence>
        </table>
      </div>
    </div>
  );
}
