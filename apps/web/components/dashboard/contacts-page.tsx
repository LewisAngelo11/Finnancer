"use client";

import { useCallback, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MinusCircle,
  MoreHorizontal,
  Plus,
  Search,
  UserRound,
  Users,
} from "lucide-react";

import {
  ContactFormDialog,
  type ContactDraft,
} from "@/components/dashboard/contact-form-dialog";
import { Select } from "@/components/ui/select";

type ContactStatus = "Activo" | "Inactivo";

type Contact = ContactDraft & {
  id: string;
  status: ContactStatus;
};

function blank(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "—";
}

function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`;
  return letters.toLocaleUpperCase("es") || "—";
}

function EmptyContacts({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Users className="h-6 w-6" />
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold">No tienes contactos registrados</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">
        Agrega tu primer cliente o proveedor para comenzar a organizar a quién facturas y a quién pagas.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover"
      >
        <Plus className="h-4 w-4" />
        Agregar contacto
      </button>
    </div>
  );
}

function StatusBadge({ status }: { status: ContactStatus }) {
  const active = status === "Activo";
  const Icon = active ? CheckCircle2 : MinusCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        active
          ? "bg-primary/10 text-primary ring-1 ring-primary/25"
          : "bg-overlay-strong text-muted-foreground"
      }`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}

export function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");

  const closeForm = useCallback(() => setFormOpen(false), []);

  function openForm() {
    setFormSession((session) => session + 1);
    setFormOpen(true);
  }

  function createContact(draft: ContactDraft) {
    setContacts((current) => [
      ...current,
      {
        ...draft,
        id: crypto.randomUUID(),
        status: "Activo",
      },
    ]);
  }

  const clients = contacts.filter(
    (contact) => contact.kind === "Cliente" || contact.kind === "Ambos",
  ).length;
  const suppliers = contacts.filter(
    (contact) => contact.kind === "Proveedor" || contact.kind === "Ambos",
  ).length;
  const stats = [
    {
      label: "Contactos",
      value: String(contacts.length),
      note: `${countLabel(clients, "cliente", "clientes")} · ${countLabel(suppliers, "proveedor", "proveedores")}`,
      icon: Users,
    },
    {
      label: "Clientes",
      value: String(clients),
      note: "a quienes facturas",
      icon: UserRound,
    },
    {
      label: "Proveedores",
      value: String(suppliers),
      note: "a quienes pagas",
      icon: Building2,
    },
  ];

  const normalizedQuery = query.trim().toLocaleLowerCase("es");
  const visibleContacts = contacts.filter((contact) => {
    const matchesQuery =
      normalizedQuery.length === 0 ||
      contact.name.toLocaleLowerCase("es").includes(normalizedQuery);
    const matchesKind =
      kind === "" ||
      contact.kind === kind ||
      (contact.kind === "Ambos" && (kind === "Cliente" || kind === "Proveedor"));
    const matchesStatus = status === "" || contact.status === status;
    return matchesQuery && matchesKind && matchesStatus;
  });

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">Contactos</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Mis contactos</h1>
          <p className="mt-1 max-w-2xl text-sm text-subtle">
            Administra clientes y proveedores de tu negocio.
          </p>
        </div>
        <button
          type="button"
          onClick={openForm}
          className="btn-glow inline-flex items-center justify-center gap-2 self-start rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Agregar contacto
        </button>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-border bg-overlay-soft p-5 sm:p-6">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <stat.icon className="h-4 w-4 text-primary" />
              {stat.label}
            </p>
            <p className="mt-2 font-display text-2xl font-bold tracking-tight">{stat.value}</p>
            <p className="mt-1 text-xs text-subtle">{stat.note}</p>
          </div>
        ))}
      </section>

      <section className="mt-8">
        <div className="mb-4">
          <h2 className="font-display text-lg font-semibold">Tus contactos</h2>
          <p className="mt-0.5 text-sm text-subtle">
            Consulta clientes y proveedores en un solo lugar.
          </p>
        </div>

        {contacts.length === 0 ? (
          <EmptyContacts onAdd={openForm} />
        ) : (
        <div className="rounded-2xl border border-border bg-surface">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm sm:max-w-xs">
              <Search className="h-4 w-4 text-faint" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por nombre..."
                aria-label="Buscar por nombre"
                className="w-full bg-transparent outline-none placeholder:text-faint"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                label="Todos los tipos"
                compact
                defaultValue=""
                onValueChange={setKind}
                options={[
                  { value: "", label: "Todos los tipos" },
                  { value: "Cliente", label: "Cliente" },
                  { value: "Proveedor", label: "Proveedor" },
                  { value: "Ambos", label: "Ambos" },
                ]}
              />
              <Select
                label="Todos los estados"
                compact
                defaultValue=""
                onValueChange={setStatus}
                options={[
                  { value: "", label: "Todos los estados" },
                  { value: "Activo", label: "Activo" },
                  { value: "Inactivo", label: "Inactivo" },
                ]}
              />
            </div>
          </div>

          {visibleContacts.length === 0 ? (
            <div className="border-t border-border px-6 py-14 text-center">
              <p className="font-display text-base font-semibold">Ningún contacto coincide</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-subtle">
                Prueba con otro nombre, tipo o estado.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-208 text-left text-sm">
                  <thead>
                    <tr className="border-t border-border text-xs font-medium uppercase tracking-wide text-faint">
                      <th className="px-5 py-3 font-medium">Contacto</th>
                      <th className="px-5 py-3 font-medium">Tipo</th>
                      <th className="px-5 py-3 font-medium">Correo</th>
                      <th className="px-5 py-3 font-medium">Teléfono</th>
                      <th className="px-5 py-3 font-medium">RFC</th>
                      <th className="px-5 py-3 font-medium">Estado</th>
                      <th className="px-3 py-3">
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {visibleContacts.map((contact) => (
                      <tr key={contact.id} className="transition-colors hover:bg-overlay-soft">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-xs font-semibold text-primary">
                              {initials(contact.name)}
                            </span>
                            <span className="font-medium text-foreground">{contact.name}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                          {contact.kind}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                          {blank(contact.email)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                          {blank(contact.phone)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                          {blank(contact.rfc)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <StatusBadge status={contact.status} />
                        </td>
                        <td className="px-3 py-3.5">
                          <button
                            type="button"
                            aria-label={`Acciones de ${contact.name}`}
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
                  Mostrando {visibleContacts.length === 1 ? "1" : `1–${visibleContacts.length}`} de {visibleContacts.length} contactos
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
            </>
          )}
        </div>
        )}
      </section>

      <ContactFormDialog
        key={formSession}
        open={formOpen}
        onClose={closeForm}
        onCreate={createContact}
      />
    </>
  );
}
