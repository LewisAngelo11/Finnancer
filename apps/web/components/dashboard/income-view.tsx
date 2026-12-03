"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Plus,
  Search,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Select } from "../ui/select";
import { Skeleton } from "../ui/skeleton";
import { useEffect, useState } from "react";
import {
  CategoryFormDialog,
  categoriaFromRecord,
  type Categoria,
  type CategoryDialogMode,
  type CategoryDraft
} from "./category-form-dialog";
import { listTransactions, PaymentMethod, transactionOf, TransactionStatus, TransactionType, type TransactionRecord } from "@/lib/services/transactions";
import { CategoriesTable } from "./categories-table";
import { ApiError } from "@/lib/services/api";
import { createCategory, updateCategory, customCategoriesOf, listCategories, categoriesOf } from "@/lib/services/categories";
import { formatDateTime } from "@/lib/utils/format-date";

let stats = [
  {
    label: "Ingresos este mes",
    value: "",
    note: "",
    icon: TrendingUp,
  },
  {
    label: "Ingresos este año",
    value: "",
    note: "",
    icon: ArrowUpRight,
  },
  {
    label: "Promedio mensual",
    value: "",
    note: "",
    icon: Wallet,
  },
];

const CUENTAS = ["Banco principal", "Efectivo"];

const ESTADO_LABEL: Record<TransactionRecord["status"], string> = {
  pending: "Pendiente",
  paid: "Pagado",
  collected: "Cobrado",
  completed: "Completada",
  cancelled: "Cancelado",
};

function EstadoBadge({ estado }: { estado: TransactionRecord["status"] }) {
  const cobrado = estado === "collected";
  const Icon = cobrado ? CheckCircle2 : Clock;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        cobrado
          ? "bg-primary/10 text-primary ring-1 ring-primary/25"
          : "bg-overlay-strong text-muted-foreground"
      }`}
    >
      <Icon className="h-3 w-3" />
      {ESTADO_LABEL[estado]}
    </span>
  );
}

function EmptyIncomes({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <ArrowUpRight className="h-6 w-6" />
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold">No tienes ingresos registrados</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">
        Agrega tu primera transacción para comenzar a tener registro de tus ingresos.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover"
      >
        <Plus className="h-4 w-4" />
        Nuevo ingreso
      </button>
    </div>
  );
}

function IncomesTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }, (_, index) => (
        <tr key={index}>
          <td className="px-5 py-3.5">
            <Skeleton width={132} height={14} />
          </td>
          <td className="px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Skeleton width={36} height={36} radius={12} />
              <Skeleton width={148} height={14} />
            </div>
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={96} height={14} />
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={112} height={14} />
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={84} height={24} radius={999} />
          </td>
          <td className="px-5 py-3.5">
            <div className="flex justify-end">
              <Skeleton width={72} height={14} />
            </div>
          </td>
          <td className="px-3 py-3.5">
            <Skeleton width={32} height={32} radius={8} />
          </td>
        </tr>
      ))}
    </>
  );
}

function FilterSelect({
  placeholder,
  options,
}: {
  placeholder: string;
  options: string[];
}) {
  return (
    <Select
      label={placeholder}
      compact
      options={[
        { value: "", label: placeholder },
        ...options.map((option) => ({ value: option, label: option })),
      ]}
    />
  );
}

export function IncomeView({
  onNewIncome,
}: {
  onNewIncome?: () => void;
}) {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [customCategories, setCustomCategories] = useState<Categoria[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [categoryDialog, setCategoryDialog] = useState<{
    mode: CategoryDialogMode;
    categoria?: Categoria;
  } | null>(null);
  const reduceMotion = useReducedMotion();
  const fade = { duration: reduceMotion ? 0 : 0.22, ease: "easeOut" as const };

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        const records = await listCategories();

        if (!active) return;

        // Todas las categorías
        setCategorias(
          categoriesOf(records, "income").map(categoriaFromRecord)
        );

        // Solo las categorías personalizadas
        setCustomCategories(
          customCategoriesOf(records, "income").map(categoriaFromRecord)
        )
        setLoadError("");
      } catch (error: unknown) {
        if (!active) return;

        setLoadError(
          error instanceof ApiError
            ? error.message
            : "No se pudieron cargar las categorías.",
        );
      } finally {
        if (active) setLoadingCategories(false);
      }
    };

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const getTransactions = async () => {
      setLoadingTransactions(true);

      try {
        const records = await listTransactions();
        if (!active) return;
        setTransactions(transactionOf(records, "income"));
      } catch (error) {
        if (!active) return;
        console.error("Error fetching transactions:", error);
      } finally {
        if (active) setLoadingTransactions(false);
      }
    };

    getTransactions();

    return () => {
      active = false;
    };
  }, []);

  async function createNewCategory(draft: CategoryDraft) {
    const { category } = await createCategory({
      name: draft.nombre,
      description: draft.descripcion || null,
      type: "income",
    });

    const created = categoriaFromRecord(category);

    setCustomCategories((actuales) =>
      [...actuales, created].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    );
  }

  async function updateOneCategory(draft: CategoryDraft) {
    const { category } = await updateCategory({
      id: draft.id ?? "",
      name: draft.nombre,
      description: draft.descripcion || null,
      type: "income",
    });

    const updated = categoriaFromRecord(category);

    setCustomCategories((actuales) => 
      actuales.map((categoria) => 
        categoria.id === updated.id
          ? { ...categoria, nombre: updated.nombre, descripcion: updated.descripcion}
          : categoria
      )
    );
  }

  function openForm() {
    setCategoryDialog({ mode: "crear" });
  }

  function openEditor(categoria: Categoria) {
    setCategoryDialog({ mode: "editar", categoria });
  }

  function openViewer(categoria: Categoria) {
    setCategoryDialog({ mode: "ver", categoria });
  }

  // Obtener el ingreso mensual
  const ingresoMensual = transactions.reduce((acc, income) => acc + income.amount, 0);
  stats[0].value = `$${ingresoMensual.toLocaleString("es-MX")}`;

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">
            Transacciones
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Ingresos
          </h1>
          <p className="mt-1 text-sm text-subtle">
            Registra y da seguimiento a los ingresos de tu espacio.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openForm}
            className="flex items-center gap-2 rounded-full border border-border bg-overlay px-4 py-2 text-sm font-medium transition-colors hover:bg-overlay-strong hover:text-foreground"
          >
            <Plus className="h-4 w-4" />
            Agregar categoría
          </button>
          <button
            type="button"
            onClick={onNewIncome}
            className="btn-glow inline-flex items-center gap-2 rounded-full bg-button px-4 py-2 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
          >
            <Plus className="h-4 w-4" />
            Nuevo ingreso
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-overlay-soft p-5"
          >
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <stat.icon className="h-4 w-4 text-primary" />
              {stat.label}
            </p>
            <AnimatePresence mode="wait" initial={false}>
              {loadingTransactions ? (
                <motion.div
                  key="stat-skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                  className="mt-2 space-y-2"
                >
                  <Skeleton width={128} height={28} radius={8} />
                  <Skeleton width={88} height={12} radius={6} />
                </motion.div>
              ) : (
                <motion.div
                  key="stat-value"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                >
                  <p className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {stat.value === "" ? "$0" : stat.value} MXN
                  </p>
                  <p className="mt-1 text-xs font-medium text-subtle">
                    {stat.note === "" ? "Sin registro" : stat.note}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <div
        className="mt-6 min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface"
        aria-busy={loadingTransactions}
      >
        <AnimatePresence mode="wait" initial={false}>
        {!loadingTransactions && transactions.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
            <EmptyIncomes onAdd={onNewIncome ?? (() => {})} />
          </motion.div>
        ) : (
          <motion.div
            key={loadingTransactions ? "loading" : "ready"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
          {loadingTransactions ? (
            <span className="sr-only">Cargando ingresos</span>
          ) : null}
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm sm:max-w-xs">
                <Search className="h-4 w-4 text-faint" />
                <input
                  placeholder="Buscar por concepto…"
                  disabled={loadingTransactions}
                  className="w-full bg-transparent outline-none placeholder:text-faint disabled:cursor-not-allowed"
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <FilterSelect placeholder="Todas las categorías" options={categorias.map((categoria) => categoria.nombre)} />
                <FilterSelect placeholder="Todas las cuentas" options={CUENTAS} />
              </div>
            </div>

            <div className="max-w-full overflow-x-auto">
              <table className="w-full min-w-0 text-left text-sm">
                <thead>
                  <tr className="border-t border-border text-xs font-medium uppercase tracking-wide text-faint">
                    <th className="px-5 py-3 font-medium">Concepto</th>
                    <th className="px-5 py-3 font-medium">Categoría</th>
                    <th className="px-5 py-3 font-medium">Cuenta</th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                    <th className="px-5 py-3 text-right font-medium">Monto</th>
                    <th className="px-5 py-3 font-medium">Fecha y hora</th>
                    <th className="px-3 py-3 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loadingTransactions ? (
                    <IncomesTableSkeleton />
                  ) : (
                    transactions.map((transaction) => (
                      <tr
                        key={transaction.id}
                        className="transition-colors hover:bg-overlay-soft"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                            <span className="whitespace-nowrap font-medium text-foreground">
                              {transaction.concept}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                          {transaction.category?.name}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                          {transaction.to_account?.name}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <EstadoBadge estado={transaction.status} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-primary">
                          ${transaction.amount.toLocaleString("es-MX")}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                          {formatDateTime(transaction.occurred_at)}
                        </td>
                        <td className="px-3 py-3.5">
                          <button
                            type="button"
                            aria-label={`Acciones de ${transaction.concept}`}
                            className="grid h-8 w-8 place-items-center rounded-lg text-faint transition-colors hover:bg-overlay hover:text-foreground"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              {loadingTransactions ? (
                <Skeleton width={148} height={12} radius={6} />
              ) : (
                <p className="text-xs text-muted-foreground">
                  Mostrando 1–{transactions.length} de {transactions.length} ingresos
                </p>
              )}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled
                  aria-label="Página anterior"
                  className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-overlay-strong text-sm font-medium">
                  1
                </span>
                <button
                  type="button"
                  disabled
                  aria-label="Página siguiente"
                  className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

          </motion.div>
        )}
        </AnimatePresence>

        <CategoryFormDialog
          tipoCategoria="Ingreso"
          open={categoryDialog !== null}
          onClose={() => setCategoryDialog(null)}
          mode={categoryDialog?.mode}
          categoria={categoryDialog?.categoria}
          onCreate={createNewCategory}
          onEdit={updateOneCategory}
        />
      </div>

      {loadError ? (
        <p role="alert" className="mt-4 text-sm text-red-400">{loadError}</p>
      ) : null}

      <CategoriesTable
        categorias={customCategories}
        loading={loadingCategories}
        onView={(categoria) => openViewer(categoria)}
        onEdit={(categoria) => openEditor(categoria)}
        onArchive={(categoria) =>
          setCategorias((actuales) =>
            actuales.filter((actual) => actual.id !== categoria.id)
          )
        }
      />
    </>
  );
}