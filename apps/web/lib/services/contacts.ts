import { apiRequest } from "@/lib/services/api";

export type ContactPersonType = "individual" | "organization";
export type ContactKind = "client" | "supplier" | "both";
export type ContactStatus = "active" | "inactive";

export type ContactRecord = {
  id: string;
  name: string;
  person_type: ContactPersonType | null;
  kind: ContactKind;
  email: string | null;
  phone: string | null;
  rfc: string | null;
  status: ContactStatus;
  created_at: string;
};

export type CreateContactInput = {
  name: string;
  person_type: ContactPersonType | null;
  kind: ContactKind;
  email: string | null;
  phone: string | null;
  rfc: string | null;
};

export function createContact(input: CreateContactInput) {
  return apiRequest<{ contact: ContactRecord }>(
    "/api/contacts",
    { method: "POST", body: input },
    "No se pudo registrar el contacto.",
  );
}

export function updateContact(input: CreateContactInput & { id: string }) {
  return apiRequest<{ contact: ContactRecord }>(
    "/api/contacts",
    { method: "PATCH", body: input },
    "No se pudo editar el contacto.",
  );
}

function isPersonType(value: unknown): value is ContactPersonType | null {
  return value === null || value === "individual" || value === "organization";
}

function optionalContactText(value: unknown) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function normalizeContactRecord(value: unknown): ContactRecord | null {
  if (!value || typeof value !== "object") return null;

  const row = value as Partial<ContactRecord>;
  const name = typeof row.name === "string" ? row.name.trim() : "";

  if (typeof row.id !== "string" || row.id.length === 0 || name.length === 0) return null;
  if (row.kind !== "client" && row.kind !== "supplier" && row.kind !== "both") return null;
  if (!isPersonType(row.person_type ?? null)) return null;

  return {
    id: row.id,
    name,
    person_type: row.person_type ?? null,
    kind: row.kind,
    email: optionalContactText(row.email),
    phone: optionalContactText(row.phone),
    rfc: optionalContactText(row.rfc),
    status: row.status === "inactive" ? "inactive" : "active",
    created_at: typeof row.created_at === "string" ? row.created_at : "",
  };
}

export async function listContacts() {
  const data = await apiRequest<{ contacts: unknown }>(
    "/api/contacts",
    { cache: "no-store" },
    "No se pudieron cargar los contactos.",
  );
  const rows = Array.isArray(data.contacts) ? data.contacts : [];

  return rows.flatMap((row) => {
    const contact = normalizeContactRecord(row);
    return contact ? [contact] : [];
  });
}
