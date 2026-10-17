import { apiRequest } from "@/lib/services/api";

export type FinancialSpace = {
  id: string;
  name: string;
  type: "personal" | "business";
  role: "owner" | "admin" | "member" | "viewer";
};

export async function getCurrentFinancialSpace() {
  const data = await apiRequest<{ financialSpace: FinancialSpace | null }>(
    "/api/financial-spaces/current",
    { cache: "no-store" },
    "No pudimos cargar el espacio.",
  );

  return data.financialSpace ?? null;
}

export function updateCurrentFinancialSpace(input: {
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
