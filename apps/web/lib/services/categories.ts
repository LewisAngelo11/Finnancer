import { apiRequest } from "@/lib/services/api";

export type CategoryType = "income" | "expense";

export type CategoryRecord = {
  id: string;
  financial_space_id: string | null;
  name: string;
  description: string | null;
  type: CategoryType;
  archived_at: string | null;
  created_at: string;
};

export type CreateCategoryInput = {
  name: string;
  description: string | null;
  type: CategoryType;
};

export type UpdateCategoryInput = CreateCategoryInput & { id: string };

export type CategoryCatalog = {
  categories: CategoryRecord[];
  financialSpaceId: string;
  canManage: boolean;
};

export const categoryTypes = [
  { value: "income", label: "Ingreso" },
  { value: "expense", label: "Gasto" },
];

export function isCategoryType(value: unknown): value is CategoryType {
  return value === "income" || value === "expense";
}

function optionalText(value: unknown) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function normalizeCategoryRecord(value: unknown): CategoryRecord | null {
  if (!value || typeof value !== "object") return null;

  const row = value as Partial<CategoryRecord>;
  const name = typeof row.name === "string" ? row.name.trim() : "";

  if (typeof row.id !== "string" || row.id.length === 0 || name.length === 0) return null;
  if (!isCategoryType(row.type)) return null;

  return {
    id: row.id,
    financial_space_id: typeof row.financial_space_id === "string" ? row.financial_space_id : null,
    name,
    description: optionalText(row.description),
    type: row.type,
    archived_at: typeof row.archived_at === "string" ? row.archived_at : null,
    created_at: typeof row.created_at === "string" ? row.created_at : "",
  };
}

// Una referencia histórica se puede conservar al editar, nunca asignar a un alta.
export function categoriesOf(records: CategoryRecord[], type: CategoryType, currentId?: string | null) {
  return records.filter(
    (record) => record.type === type && (record.archived_at === null || record.id === currentId),
  );
}

export function categoryOption(category: CategoryRecord) {
  return {
    value: category.id,
    label: category.archived_at ? `${category.name} (archivada)` : category.name,
  };
}

export async function getCategoryCatalog(): Promise<CategoryCatalog> {
  const data = await apiRequest<CategoryCatalog>(
    "/api/categories",
    { cache: "no-store" },
    "No se pudieron cargar las categorías.",
  );
  const rows = Array.isArray(data.categories) ? data.categories : [];
  const categories = rows.flatMap((row) => {
    const category = normalizeCategoryRecord(row);
    return category ? [category] : [];
  });

  return { categories, financialSpaceId: data.financialSpaceId, canManage: data.canManage === true };
}

export async function listCategories() {
  return (await getCategoryCatalog()).categories;
}

export function createCategory(input: CreateCategoryInput, spaceId: string) {
  return apiRequest<{ category: CategoryRecord }>(
    "/api/categories",
    { method: "POST", body: { ...input, financial_space_id: spaceId } },
    "No se pudo registrar la categoría.",
  );
}

export function updateCategory(
  input: UpdateCategoryInput | { id: string; action: "archive" | "restore" },
  spaceId: string,
) {
  return apiRequest<{ category: CategoryRecord }>(
    "/api/categories",
    { method: "PATCH", body: { ...input, financial_space_id: spaceId } },
    "No se pudo actualizar la categoría.",
  );
}
