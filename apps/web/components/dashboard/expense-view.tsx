"use client";

import {
  ArrowDownRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Plus,
  Search,
  TrendingDown,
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
    label: "Gastos este mes",
    value: "$12,940",
    note: "-3.1% vs mes anterior",
    icon: TrendingDown,
  },
  {
    label: "Gastos este año",
    value: "$96,780",
    note: "+6.4% vs 2025",
    icon: ArrowDownRight,
  },
  {
    label: "Promedio mensual",
    value: "$10,753",
    note: "últimos 9 meses",
    icon: Wallet,
  },
];

type Gasto = {
  fecha: string;
  concepto: string;
  categoria: string;
  cuenta: string;
  estado: "Pagado" | "Pendiente";
  monto: string;
};

const gastos: Gasto[] = [
  {
    fecha: "12 sep, 2026",
    concepto: "Renta de oficina",
    categoria: "Renta",
    cuenta: "Banco principal",
    estado: "Pagado",
    monto: "-$8,500.00",
  },
  {
    fecha: "10 sep, 2026",
    concepto: "Suscripción de software",
    categoria: "Software",
    cuenta: "Tarjeta empresarial",
    estado: "Pagado",
    monto: "-$649.00",
  },
  {
    fecha: "08 sep, 2026",
    concepto: "Campaña en redes sociales",
    categoria: "Marketing",
    cuenta: "Tarjeta empresarial",
    estado: "Pagado",
    monto: "-$1,800.00",
  },
  {
    fecha: "05 sep, 2026",
    concepto: "Material de oficina",
    categoria: "Suministros",
    cuenta: "Efectivo",
    estado: "Pagado",
    monto: "-$735.00",
  },
  {
    fecha: "15 sep, 2026",
    concepto: "Servicio de internet",
    categoria: "Servicios",
    cuenta: "Sin asignar",
    estado: "Pendiente",
    monto: "-$1,256.00",
  },
];

const CUENTAS = ["Banco principal", "Tarjeta empresarial", "Efectivo"];

function EstadoBadge({ estado }: { estado: Gasto["estado"] }) {
  const pagado = estado === "Pagado";
  const Icon = pagado ? CheckCircle2 : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        pagado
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

export function ExpenseView({
  onNewExpense,
}: {
  onNewExpense?: () => void;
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
          categoriesOf(records, "expense").map(categoriaFromRecord)
        );

        // Solo las categorías personalizadas
        setCustomCategories(
          customCategoriesOf(records, "expense").map(categoriaFromRecord)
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
      type: "expense",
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
        type: "expense",
      });
  
      const updated = categoriaFromRecord(category);
  
      setCustomCategories((actuales) => 
        actuales.map((categoria) => 
          categoria.id === updated.id
            ? { ...categoria, nombre: updated.nombre, descripcion: updated.descripcion }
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
            Gastos
          </h1>
          <p className="mt-1 text-sm text-subtle">
            Registra y da seguimiento a los gastos de tu espacio.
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
            onClick={onNewExpense}
            className="btn-glow inline-flex items-center gap-2 rounded-full bg-button px-4 py-2 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
          >
            <Plus className="h-4 w-4" />
            Nuevo gasto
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
              {gastos.map((gasto) => (
                <tr
                  key={gasto.concepto}
                  className="transition-colors hover:bg-overlay-soft"
                >
                  <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                    {gasto.fecha}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <ArrowDownRight className="h-4 w-4" />
                      </span>
                      <span className="whitespace-nowrap font-medium text-foreground">
                        {gasto.concepto}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                    {gasto.categoria}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                    {gasto.cuenta}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <EstadoBadge estado={gasto.estado} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-foreground">
                    {gasto.monto}
                  </td>
                  <td className="px-3 py-3.5">
                    <button
                      type="button"
                      aria-label={`Acciones de ${gasto.concepto}`}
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
            Mostrando 1–5 de 5 gastos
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
          tipoCategoria="Gasto"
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
