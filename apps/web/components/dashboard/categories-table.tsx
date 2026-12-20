"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Archive,
  ArchiveRestore,
  Loader2,
  LockKeyhole,
  Pencil,
  Search,
  Tag,
} from "lucide-react";

import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryTypes, type CategoryRecord } from "@/lib/services/categories";
import { RowActionsMenu, type RowAction } from "./row-actions-menu";
import { SectionTabs } from "./section-tabs";
import { TablePagination, TablePaginationSkeleton, usePagination } from "./table-pagination";
import { StatusBadge } from "./status-badge";

const tabs = [
  { id: "all", label: "Todas" },
  { id: "system", label: "Predeterminadas" },
  { id: "custom", label: "Personalizadas" },
] as const;
const typeOptions = [{ value: "", label: "Todos los tipos" }, ...categoryTypes];
const statusOptions = [
  { value: "", label: "Todos los estados" },
  { value: "active", label: "Activa" },
  { value: "archived", label: "Archivada" },
];
const pageSize = 8;
// Reserva una página completa y cuenta los separadores de 1 px por separado.
const panelClasses =
  "grid grid-cols-1 [--header-height:0px] [--row-height:5.75rem] [--footer-height:5.5rem] sm:[--header-height:calc(2.5rem+1px)] sm:[--row-height:3.25rem] sm:[--footer-height:4rem]";
const panelStyle = {
  gridTemplateRows: `calc(var(--header-height) + ${pageSize} * (var(--row-height) + 1px)) calc(var(--footer-height) + 1px)`,
};

type Filters = {
  origin: (typeof tabs)[number]["id"];
  query: string;
  type: string;
  status: string;
};
const initialFilters: Filters = { origin: "all", query: "", type: "", status: "" };

type CategoriesTableProps = {
  categories: CategoryRecord[];
  canManage: boolean;
  loading: boolean;
  error: string;
  onRetry: () => void;
  pendingId: string | null;
  onEdit: (trigger: HTMLElement, category: CategoryRecord) => void;
  onToggleArchive: (category: CategoryRecord) => void;
};

function normalize(value: string) {
  return value.trim().toLocaleLowerCase("es").normalize("NFD").replace(/\p{M}/gu, "");
}

function filterCategories(categories: CategoryRecord[], filters: Filters) {
  const query = normalize(filters.query);
  return categories.filter((category) => {
    const origin = category.financial_space_id === null ? "system" : "custom";
    const status = category.archived_at ? "archived" : "active";
    return (
      (filters.origin === "all" || filters.origin === origin) &&
      (!filters.type || filters.type === category.type) &&
      (!filters.status || filters.status === status) &&
      (!query || normalize(category.name).includes(query))
    );
  });
}

function CategoryLock({ system }: { system: boolean }) {
  const message = system
    ? "Esta categoría del sistema no se puede modificar."
    : "No tienes permisos para modificar esta categoría.";
  return (
    <span
      role="img"
      aria-label={message}
      tabIndex={0}
      className="group relative grid size-9 place-items-center rounded-lg text-muted-foreground"
    >
      <LockKeyhole className="size-4" strokeWidth={1.6} />
      <span
        role="tooltip"
        className="pointer-events-none absolute right-0 bottom-full z-10 hidden w-52 rounded-lg bg-foreground px-3 py-2 text-left text-xs text-background shadow-md group-hover:block group-focus:block"
      >
        {message}
      </span>
    </span>
  );
}

function CategoryTableLayout({ children, page }: { children: ReactNode, page: number }) {
  return (
    <motion.div
      key={page}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
    <table className="block w-full self-start text-left text-sm sm:table md:table-fixed" aria-label="Categorías">
      <thead className="hidden border-y border-border bg-overlay-soft text-[11px] leading-4 uppercase tracking-wide text-subtle sm:table-header-group">
        <tr>
          <th className="w-1/3 px-5 py-3 font-medium">Categoría</th>
          <th className="w-1/6 px-3 py-3 font-medium">Tipo</th>
          <th className="px-3 py-3 font-medium">Origen</th>
          <th className="px-3 py-3 font-medium">Estado</th>
          <th className="w-24 px-3 py-3 text-center font-medium">Acciones</th>
        </tr>
      </thead>
      <tbody className="block divide-y divide-border border-t border-border sm:table-row-group sm:border-t-0">
        {children}
      </tbody>
    </table>
    </motion.div>
  );
}

type CategoryRowProps = {
  icon: ReactNode;
  name: ReactNode;
  type: ReactNode;
  origin: ReactNode;
  status: ReactNode;
  actions: ReactNode;
};

function CategoryRow({ icon, name, type, origin, status, actions }: CategoryRowProps) {
  return (
    <tr className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 px-3 py-3 transition-colors hover:bg-overlay-soft sm:table-row">
      <td className="col-span-2 sm:px-5 sm:py-2">
        <div className="flex items-center gap-2.5">
          {icon}
          {name}
        </div>
      </td>
      <td className="text-xs text-muted-foreground sm:px-3 sm:py-2 sm:text-sm">{type}</td>
      <td className="text-xs text-muted-foreground sm:px-3 sm:py-2 sm:text-sm">{origin}</td>
      <td className="flex items-center sm:table-cell sm:px-3 sm:py-2">{status}</td>
      <td className="col-start-3 row-start-1 sm:px-3 sm:py-2">
        <div className="grid h-9 place-items-center">{actions}</div>
      </td>
    </tr>
  );
}

function CategoriesTableSkeleton({ page }: { page: number }) {
  return (
    <div
      aria-hidden="true"
      className={panelClasses}
      style={panelStyle}>
      <CategoryTableLayout page={page}>
        {Array.from({ length: pageSize }, (_, index) => (
          <CategoryRow
            key={index}
            icon={<Skeleton width={32} height={32} radius={8} />}
            name={<Skeleton width="60%" height={14} className="max-w-36" />}
            type={<Skeleton width={48} height={14} />}
            origin={<Skeleton width={96} height={14} className="max-w-full" />}
            status={<Skeleton width={84} height={24} radius={999} />}
            actions={<Skeleton width={32} height={32} radius={8} />}
          />
        ))}
      </CategoryTableLayout>
      <TablePaginationSkeleton />
    </div>
  );
}

export function CategoriesTable({
  categories,
  canManage,
  loading,
  error,
  onRetry,
  pendingId,
  onEdit,
  onToggleArchive,
}: CategoriesTableProps) {
  const reduceMotion = useReducedMotion();
  const [filters, setFilters] = useState(initialFilters);
  const visible = filterCategories(categories, filters);
  const { rows, pagination } = usePagination(visible, pageSize);

  function changeFilters(next: Partial<Filters>) {
    setFilters((previous) => ({ ...previous, ...next }));
    pagination.onChange(1);
  }

  function renderActions(category: CategoryRecord, index: number) {
    const system = category.financial_space_id === null;
    if (system || !canManage) return <CategoryLock system={system} />;
    if (pendingId === category.id) {
      return <Loader2 aria-label="Guardando" className="size-4 animate-spin" />;
    }
    const toggle = () => onToggleArchive(category);
    const actions: RowAction[] = category.archived_at
      ? [{ label: "Restaurar", icon: ArchiveRestore, onSelect: toggle }]
      : [
          { label: "Editar", icon: Pencil, onSelect: (trigger) => onEdit(trigger, category) },
          { label: "Archivar", icon: Archive, danger: true, onSelect: toggle },
        ];
    return (
      <RowActionsMenu
        buttonLabel={`Acciones de ${category.name}`}
        opensUp={index > 0}
        actions={actions}
      />
    );
  }

  return (
    <>
      <SectionTabs
        label="Origen de las categorías"
        tabs={tabs}
        value={filters.origin}
        onChange={(origin) => changeFilters({ origin })}
      />
      <section
        aria-label="Catálogo de categorías"
        aria-busy={loading}
        className="mt-6 min-w-0 rounded-2xl border border-border bg-surface"
      >
        <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm focus-within:border-primary/50">
            <Search className="size-4 shrink-0 text-subtle" />
            <input
              type="search"
              aria-label="Buscar categoría"
              placeholder="Buscar categoría..."
              className="w-full min-w-0 bg-transparent outline-none placeholder:text-subtle"
              value={filters.query}
              onChange={(event) => changeFilters({ query: event.target.value })}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Todos los tipos"
              compact
              value={filters.type}
              options={typeOptions}
              onValueChange={(type) => changeFilters({ type })}
            />
            <Select
              label="Todos los estados"
              compact
              value={filters.status}
              options={statusOptions}
              onValueChange={(status) => changeFilters({ status })}
            />
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {loading ? (
            <motion.div
              key="categories-loading"
              role="status"
              aria-label="Cargando categorías"
              exit={{ opacity: 0, y: -2 }}
              transition={{ duration: reduceMotion ? 0 : 0.15, ease: "easeOut" }}
            >
              <CategoriesTableSkeleton page={pagination.page}/>
            </motion.div>
          ) : (
            <motion.div
              key={filters.origin}
              className={panelClasses}
              style={panelStyle}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
            >
              {error ? (
                <div role="alert" className="row-span-2 border-t border-border px-6 py-14 text-center">
                  <p className="text-sm text-muted-foreground">{error}</p>
                  <button type="button" className="mt-3 text-sm font-semibold underline" onClick={onRetry}>
                    Reintentar
                  </button>
                </div>
              ) : visible.length === 0 ? (
                <div role="status" className="row-span-2 border-t border-border px-6 py-14 text-center">
                  <p className="font-display font-semibold">
                    {categories.length ? "Ninguna categoría coincide" : "Aún no hay categorías"}
                  </p>
                  {categories.length > 0 && (
                    <button
                      type="button"
                      className="mt-3 text-sm text-muted-foreground underline"
                      onClick={() => changeFilters(initialFilters)}
                    >
                      Limpiar filtros
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <CategoryTableLayout page={pagination.page}>
                    {rows.map((category, index) => (
                      <CategoryRow
                        key={category.id}
                        icon={
                          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-overlay text-muted-foreground">
                            <Tag className="size-4" strokeWidth={1.5} />
                          </span>
                        }
                        name={
                          <span
                            title={category.name}
                            className="line-clamp-2 min-w-0 font-semibold leading-4.5 wrap-anywhere"
                          >
                            {category.name}
                          </span>
                        }
                        type={category.type === "income" ? "Ingreso" : "Gasto"}
                        origin={category.financial_space_id === null ? "Predeterminada" : "Personalizada"}
                        status={<StatusBadge status={category.archived_at ? "Archivada" : "Activa"} />}
                        actions={renderActions(category, index)}
                      />
                    ))}
                  </CategoryTableLayout>
                  <TablePagination pagination={pagination} singular="categoría" plural="categorías" />
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </>
  );
}
