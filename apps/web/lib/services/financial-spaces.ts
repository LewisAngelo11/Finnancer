import { apiRequest } from "@/lib/services/api";

type FinancialSpaceRole = "owner" | "admin" | "member" | "viewer";

export type FinancialSpace = {
  id: string;
  name: string;
  type: "personal" | "business";
  role: FinancialSpaceRole;
};

export type FinancialSpaces = {
  role: FinancialSpaceRole;
  financial_spaces: Omit<FinancialSpace, "role">;
}

export async function getCurrentFinancialSpace() {
  const data = await apiRequest<{ financialSpace: FinancialSpace | null }>(
    "/api/financial-spaces/current",
    { cache: "no-store" },
    "No pudimos cargar el espacio.",
  );

  return data.financialSpace ?? null;
}

export async function getAllFinancialSpace(signal?: AbortSignal) {
  const data = await apiRequest<{ financialSpaces: FinancialSpaces[] | null }>(
    "/api/financial-spaces/all",
    {
      cache: "no-store",
      signal,
    },
    "No pudimos cargar sus espacios.",
  );

  return data.financialSpaces;
}

export async function updateCurrentFinancialSpace(input: {
  id: string;
  name: string;
  type: FinancialSpace["type"];
  password: string;
}) {
  return apiRequest<{ financialSpace: FinancialSpace }>(
    "/api/financial-spaces/current",
    { method: "PATCH", body: input },
    "No pudimos guardar los cambios.",
  );
}

export async function changeFinancialSpace(input: {
  financialSpaceId: string;
}) {
  await apiRequest<{ changed: boolean }>(
    "/api/financial-spaces/active",
    { method: "PATCH", body: input },
    "No se pudo cambiar de espacio financiero.",
  );
}
