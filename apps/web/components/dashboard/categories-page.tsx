"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

import { modalOriginFromElement, type ModalOrigin } from "@/components/auth-modal-shell";
import { ApiError } from "@/lib/services/api";
import {
  createCategory,
  getCategoryCatalog,
  updateCategory,
  type CategoryCatalog,
  type CategoryRecord,
  type CreateCategoryInput,
} from "@/lib/services/categories";
import { CategoriesTable } from "./categories-table";
import { CategoryFormDialog } from "./category-form-dialog";
import { useFinancialSpace } from "@/app/context/financial-space-context";

type FormSession = {
  key: number;
  open: boolean;
  origin: ModalOrigin;
  category: CategoryRecord | null;
};

export function CategoriesPage() {
  const { refreshKey } = useFinancialSpace();
  const [catalog, setCatalog] = useState<CategoryCatalog | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState<FormSession | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        setLoadingCatalog(true);
        setLoadError("");

        const data = await getCategoryCatalog();
        if (!active) return;

        setCatalog(data);
      } catch (error: unknown) {
        if (!active) return;

        setLoadError(
          error instanceof ApiError
            ? error.message
            : "No se pudieron cargar las categorías.",
        );
      } finally {
        if (active) setLoadingCatalog(false);
      }
    }

    loadCategories();

    return () => {
      active = false;
    };  
  }, [attempt, refreshKey]);

  function retry() {
    setLoadError("");
    setAttempt((value) => value + 1);
  }

  function openForm(trigger: HTMLElement, category: CategoryRecord | null = null) {
    const origin = modalOriginFromElement(trigger);
    setForm((current) => ({ key: (current?.key ?? 0) + 1, open: true, origin, category }));
  }

  function closeForm() {
    setForm((current) => current && { ...current, open: false });
  }

  function applyCategory(saved: CategoryRecord) {
    setCatalog((current) => {
      if (!current || saved.financial_space_id !== current.financialSpaceId) return current;

      const categories = current.categories.filter((category) => category.id !== saved.id);

      categories.push(saved);
      categories.sort((a, b) => a.name.localeCompare(b.name, "es") || a.id.localeCompare(b.id));

      return { ...current, categories };
    });
  }

  async function saveCategory(input: CreateCategoryInput) {
    if (!catalog?.canManage) throw new ApiError("No tienes permisos suficientes.");

    const editing = form?.category;
    const { category } = editing
      ? await updateCategory({ id: editing.id, ...input }, catalog.financialSpaceId)
      : await createCategory(input, catalog.financialSpaceId);

    applyCategory(category);
    toast.success(editing ? "Categoría actualizada." : "Categoría creada.");
  }

  async function toggleArchive(record: CategoryRecord) {
    if (!catalog?.canManage || pendingId) return;

    const action = record.archived_at ? "restore" : "archive";
    setPendingId(record.id);
    
    try {
      const { category } = await updateCategory({ id: record.id, action }, catalog.financialSpaceId);
      applyCategory(category);
      toast.success(action === "archive" ? "Categoría archivada." : "Categoría restaurada.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "No se pudo cambiar el estado.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Categorías</h1>
          <p className="mt-1 text-sm text-subtle">Organiza tus ingresos y gastos.</p>
        </div>
        {catalog?.canManage && (
          <button
            type="button"
            onClick={(event) => openForm(event.currentTarget)}
            className="btn-glow inline-flex items-center justify-center gap-2 self-start rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover sm:self-auto"
          >
            <Plus className="size-4" />
            Agregar categoría
          </button>
        )}
      </div>

      <CategoriesTable
        categories={catalog?.categories ?? []}
        canManage={catalog?.canManage ?? false}
        loading={loadingCatalog && !loadError}
        error={loadError}
        onRetry={retry}
        pendingId={pendingId}
        onEdit={openForm}
        onToggleArchive={toggleArchive}
      />

      {form && (
        <CategoryFormDialog
          key={form.key}
          open={form.open}
          origin={form.origin}
          category={form.category}
          onClose={closeForm}
          onSave={saveCategory}
        />
      )}
    </>
  );
}
