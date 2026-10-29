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

export type UpdateCategoryInput = {
  id: string;
  name: string;
  description: string | null;
  type: CategoryType;
}

function isCategoryType(value: unknown): value is CategoryType {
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

// Retorna todas las categorías no archivadas, generales como custom
export function categoriesOf(records: CategoryRecord[], type: CategoryType) {
  return records.filter(
    (record) =>
      record.archived_at === null &&
      record.type === type,
  );
}

// Retorna todas las categorías custom no archivadas
export function customCategoriesOf(records: CategoryRecord[], type: CategoryType) {
  return records.filter(
    (record) =>
      record.financial_space_id !== null &&
      record.archived_at === null &&
      record.type === type,
  );
}

export function createCategory(input: CreateCategoryInput) {
  return apiRequest<{ category: CategoryRecord }>(
    "/api/categories",
    { method: "POST", body: input },
    "No se pudo registrar la categoría.",
  );
}

export async function listCategories() {
  const data = await apiRequest<{ categories: unknown }>(
    "/api/categories",
    { cache: "no-store" },
    "No se pudieron cargar las categorías.",
  );
  const rows = Array.isArray(data.categories) ? data.categories : [];

  return rows.flatMap((row) => {
    const category = normalizeCategoryRecord(row);
    return category ? [category] : [];
  });
}

export async function updateCategory(input: UpdateCategoryInput) {
  return apiRequest<{ category: CategoryRecord }>(
    "/api/categories",
    { method: "PATCH", body: input },
    "No se pudo actualizar la categoría.",
  );
}
