"use client";

import { useEffect, useState } from "react";
import { Archive, ChevronLeft, ChevronRight, Eye, Pencil, Tags } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Skeleton } from "@/components/ui/skeleton";
import { RowActionsMenu } from "./row-actions-menu";

import type { Categoria, TipoCategoria } from "./category-form-dialog";

function TipoBadge({ tipo }: { tipo: TipoCategoria }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
        tipo === "Ingreso"
          ? "bg-primary/10 text-primary ring-1 ring-primary/25"
          : "bg-overlay-strong text-muted-foreground"
      }`}
    >
      {tipo}
    </span>
  );
}

function CategoriesTableSkeleton() {
  return (
    <>
      {Array.from({ length: 4 }, (_, index) => (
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
  onView: (categoria: Categoria, trigger: HTMLElement) => void;
  onEdit: (categoria: Categoria, trigger: HTMLElement) => void;
  onArchive: (categoria: Categoria) => void;
}) {
  const reduceMotion = useReducedMotion();
  const fade = { duration: reduceMotion ? 0 : 0.22, ease: "easeOut" as const };

  const itemsPerPage = 4;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(categorias.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCategorias = categorias.slice(startIndex, endIndex);

  useEffect(() => {
    if (totalPages === 0) {
      setCurrentPage(1);
      return;
    }
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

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
              {categorias.length}{" "}
              {categorias.length === 1 ? "categoría" : "categorías"}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="min-h-73 max-w-full overflow-x-auto">
        <motion.div
          key={loading ? "loading" : currentPage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={fade}
          className="w-fit min-w-full"
        >
          <table className="w-full min-w-140 text-left text-sm">
            <thead>
              <tr className="border-y border-border bg-overlay-soft/80 text-[10px] font-medium uppercase tracking-wide text-faint">
                <th className="px-5 py-3 font-medium">Nombre</th>
                <th className="px-5 py-3 font-medium">Descripción</th>
                <th className="px-5 py-3 font-medium">Tipo</th>
                <th className="px-3 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <CategoriesTableSkeleton />
              ) : categorias.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-subtle"
                  >
                    Aún no tienes categorías personalizadas.
                  </td>
                </tr>
              ) : (
                paginatedCategorias.map((categoria, index) => (
                  <tr
                    key={categoria.id ?? categoria.nombre}
                    role="button"
                    tabIndex={0}
                    aria-label={`Ver categoría ${categoria.nombre}`}
                    onClick={(event) => onView(categoria, event.currentTarget)}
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
                        <span className="whitespace-nowrap text-[12px] font-medium text-foreground">
                          {categoria.nombre}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[11px] text-muted-foreground">
                      {categoria.descripcion || (
                        <span className="text-faint">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[11px]">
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
                          index > 0 || paginatedCategorias.length - 1 === index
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
            </tbody>
          </table>
        </motion.div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        {loading ? (
          <Skeleton width={148} height={12} radius={6} />
        ) : (
          <p className="text-xs text-muted-foreground">
            Mostrando {categorias.length > 0 ? startIndex + 1 : "0"}–
            {endIndex <= categorias.length
              ? `${endIndex}`
              : `${categorias.length}`}{" "}
            de {categorias.length}{" "}
            {categorias.length === 1 ? "categoría" : "categorías"}
          </p>
        )}
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage === 1 || loading || totalPages === 0}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            aria-label="Página anterior"
            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              type="button"
              disabled={loading}
              onClick={() => setCurrentPage(index + 1)}
              className={`${
                currentPage === index + 1
                  ? "border-muted bg-overlay-strong text-muted-foreground/80"
                  : "border-border bg-white text-muted-foreground"
              } grid h-8 w-8 place-items-center rounded-lg border text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {index + 1}
            </button>
          ))}
          <button
            type="button"
            disabled={currentPage >= totalPages || loading || totalPages === 0}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            aria-label="Página siguiente"
            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
