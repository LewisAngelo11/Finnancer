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

import { Select } from "../ui/select";
import { useEffect, useState } from "react";
import {
  CategoryFormDialog,
  categoriaFromRecord,
  type Categoria,
  type CategoryDialogMode,
  type CategoryDraft
} from "./category-form-dialog";
import { CategoriesTable } from "./categories-table";
import { ApiError } from "@/lib/services/api";
import { createCategory, updateCategory, customCategoriesOf, listCategories, categoriesOf } from "@/lib/services/categories";

const stats = [
  {
    label: "Ingresos este mes",
    value: "$28,400",
    note: "+12.4%",
    icon: TrendingUp,
  },
  {
    label: "Ingresos este año",
    value: "$214,500",
    note: "+8.2% vs 2025",
    icon: ArrowUpRight,
  },
  {
    label: "Promedio mensual",
    value: "$9,400",
    note: "últimos 12 meses",
    icon: Wallet,
  },
];

type Ingreso = {
  fecha: string;
  concepto: string;
  categoria: string;
  cuenta: string;
  estado: "Cobrado" | "Pendiente";
  monto: string;
};

const ingresos: Ingreso[] = [
  {
    fecha: "10 sep, 2026",
    concepto: "Venta mensualidad SaaS",
    categoria: "Ventas",
    cuenta: "Banco principal",
    estado: "Cobrado",
    monto: "+$5,400.00",
  },
  {
    fecha: "08 sep, 2026",
    concepto: "Servicios de consultoría",
    categoria: "Servicios",
    cuenta: "Banco principal",
    estado: "Cobrado",
    monto: "+$2,800.00",
  },
  {
    fecha: "05 sep, 2026",
    concepto: "Pago de factura #F-0042",
    categoria: "Ventas",
    cuenta: "Banco principal",
    estado: "Cobrado",
    monto: "+$1,250.00",
  },
  {
    fecha: "02 sep, 2026",
    concepto: "Aportación de capital",
    categoria: "Otros",
    cuenta: "Efectivo",
    estado: "Cobrado",
    monto: "+S5,000.00",
  },
  {
    fecha: "28 ago, 2026",
    concepto: "Intereses bancarios",
    categoria: "Otros",
    cuenta: "Banco principal",
    estado: "Pendiente",
    monto: "+$84.00",
  },
];

const CUENTAS = ["Banco principal", "Efectivo"];

function EstadoBadge({ estado }: { estado: Ingreso["estado"] }) {
  const cobrado = estado === "Cobrado";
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
      {estado}
    </span>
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
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [customCategories, setCustomCategories] = useState<Categoria[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [categoryDialog, setCategoryDialog] = useState<{
    mode: CategoryDialogMode;
    categoria?: Categoria;
  } | null>(null);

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
            <p className="mt-2 font-display text-2xl font-bold tracking-tight">
              {stat.value}
            </p>
            <p className="mt-1 text-xs font-medium text-subtle">{stat.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm sm:max-w-xs">
            <Search className="h-4 w-4 text-faint" />
            <input
              placeholder="Buscar por concepto…"
              className="w-full bg-transparent outline-none placeholder:text-faint"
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
                <th className="px-5 py-3 font-medium">Fecha</th>
                <th className="px-5 py-3 font-medium">Concepto</th>
                <th className="px-5 py-3 font-medium">Categoría</th>
                <th className="px-5 py-3 font-medium">Cuenta</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 text-right font-medium">Monto</th>
                <th className="px-3 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ingresos.map((ingreso) => (
                <tr
                  key={ingreso.concepto}
                  className="transition-colors hover:bg-overlay-soft"
                >
                  <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                    {ingreso.fecha}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                      <span className="whitespace-nowrap font-medium text-foreground">
                        {ingreso.concepto}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                    {ingreso.categoria}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                    {ingreso.cuenta}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <EstadoBadge estado={ingreso.estado} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-primary">
                    {ingreso.monto}
                  </td>
                  <td className="px-3 py-3.5">
                    <button
                      type="button"
                      aria-label={`Acciones de ${ingreso.concepto}`}
                      className="grid h-8 w-8 place-items-center rounded-lg text-faint transition-colors hover:bg-overlay hover:text-foreground"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Mostrando 1–5 de 5 ingresos
          </p>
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