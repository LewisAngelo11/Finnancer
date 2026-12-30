"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Building2,
  Eye,
  Pencil,
  Plus,
  Search,
  UserCheck,
  UserMinus,
  UserRound,
  Users,
} from "lucide-react";

import {
  modalOriginFromElement,
  type ModalOrigin,
} from "@/components/auth-modal-shell";
import { ContactDetail } from "@/components/dashboard/contact-detail";
import { StatusBadge } from "./status-badge";
import { RowActionsMenu } from "@/components/dashboard/row-actions-menu";
import { TablePagination, usePagination, defaultPageSize, } from "@/components/dashboard/table-pagination";
import {
  ContactFormDialog,
  type ContactDraft,
} from "@/components/dashboard/contact-form-dialog";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/services/api";
import {
  createContact,
  listContacts,
  updateContact,
  type ContactRecord,
  type CreateContactInput,
} from "@/lib/services/contacts";
import { useFinancialSpace } from "@/app/context/financial-space-context"; 

type ContactStatus = "Activo" | "Inactivo";

type Contact = ContactDraft & {
  id: string;
  status: ContactStatus;
  createdAt: string;
};

function blank(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "—";
}

function toContact(contact: ContactRecord): Contact {
  return {
    id: contact.id,
    name: contact.name.trim() || "—",
    personType:
      contact.person_type === "individual"
        ? "fisica"
        : contact.person_type === "organization"
          ? "moral"
          : "",
    kind:
      contact.kind === "client" ? "Cliente" : contact.kind === "supplier" ? "Proveedor" : "Ambos",
    email: contact.email?.trim() ?? "",
    phone: contact.phone?.trim() ?? "",
    rfc: contact.rfc?.trim() ?? "",
    status: contact.status === "inactive" ? "Inactivo" : "Activo",
    createdAt: typeof contact.created_at === "string" ? contact.created_at : "",
  };
}

function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`;
  return letters.toLocaleUpperCase("es") || "—";
}

function EmptyContacts({ onAdd }: { onAdd: (trigger: HTMLElement) => void }) {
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
        onClick={(event) => onAdd(event.currentTarget)}
        className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover"
      >
        <Plus className="h-4 w-4" />
        Agregar contacto
      </button>
    </div>
  );
}

function ContactsTableSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando contactos"
      className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="lg:h-92 max-w-full overflow-hidden">
        <table className="block w-full text-left text-sm lg:table">
          {/* Encabezados para escritorio */}
          <thead className="hidden whitespace-nowrap lg:table-header-group">
            <tr className="border-y border-border bg-overlay-soft/80 text-[10px] font-medium uppercase tracking-wide text-faint">
              <th className="px-5 py-3">Contacto</th>
              <th className="px-5 py-3">Tipo</th>
              <th className="px-5 py-3">Correo</th>
              <th className="px-5 py-3">Teléfono</th>
              <th className="px-5 py-3">RFC</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-3 py-3">Acciones</th>
            </tr>
          </thead>

          <tbody className="block divide-y divide-border lg:table-row-group">
            {Array.from({ length: defaultPageSize }, (_, index) => (
              <tr
                key={index}
                className="relative grid grid-cols-2 items-center gap-x-3 gap-y-3 p-3 lg:table-row lg:p-0"
              >
                {/* Contacto */}
                <td className="col-span-2 min-w-0 pr-10 lg:px-5 lg:py-3.5">
                  <div className="flex items-center gap-3">
                    <Skeleton width={36} height={36} radius={12} />
                    <div className="space-y-2">
                      <Skeleton width={120} height={14} />
                    </div>
                  </div>
                </td>

                {/* Tipo */}
                <td className="min-w-0 lg:px-5 lg:py-3.5">
                  <Skeleton
                    className="mb-1 lg:hidden"
                    width={35}
                    height={9}
                  />
                  <Skeleton width={65} height={12} />
                </td>

                {/* Correo */}
                <td className="min-w-0 lg:px-5 lg:py-3.5">
                  <Skeleton
                    className="mb-1 lg:hidden"
                    width={42}
                    height={9}
                  />
                  <Skeleton width={115} height={12} />
                </td>

                {/* Teléfono */}
                <td className="min-w-0 lg:px-5 lg:py-3.5">
                  <Skeleton
                    className="mb-1 lg:hidden"
                    width={48}
                    height={9}
                  />
                  <Skeleton width={85} height={12} />
                </td>

                {/* RFC */}
                <td className="min-w-0 lg:px-5 lg:py-3.5">
                  <Skeleton
                    className="mb-1 lg:hidden"
                    width={25}
                    height={9}
                  />
                  <Skeleton width={90} height={12} />
                </td>

                {/* Estado */}
                <td className="min-w-0 lg:px-5 lg:py-3.5">
                  <Skeleton
                    className="mb-1 lg:hidden"
                    width={42}
                    height={9}
                  />
                  <Skeleton width={60} height={22} radius={999} />
                </td>

                {/* Acciones */}
                <td className="absolute right-3 top-3 lg:static lg:px-3 lg:py-3.5">
                  <Skeleton width={36} height={36} radius={8} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ContactsPage() {
  const { refreshKey } = useFinancialSpace();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const [formOrigin, setFormOrigin] = useState<ModalOrigin | null>(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [viewingContactId, setViewingContactId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const fade = { duration: reduceMotion ? 0 : 0.22, ease: "easeOut" as const };

  const closeForm = useCallback(() => setFormOpen(false), []);

  useEffect(() => {
    let active = true;

    async function loadContacts() {
      try {
        setLoadingContacts(true);
        setLoadError("");
        setContacts([]);

        const records = await listContacts();
        if (!active) return;

        const incoming = records.map(toContact);
        setContacts(incoming);
      } catch (error: unknown) {
        if (!active) return;

        setLoadError(
            error instanceof ApiError
              ? error.message
              : "No se pudieron cargar los contactos.",
        );
      } finally {
        if (active) setLoadingContacts(false);
      }
    }

    loadContacts();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  function openForm(trigger?: HTMLElement | null) {
    setEditingContact(null);
    setFormOrigin(trigger ? modalOriginFromElement(trigger) : null);
    setFormSession((session) => session + 1);
    setFormOpen(true);
  }

  function openEditor(contact: Contact, trigger?: HTMLElement | null) {
    setEditingContact(contact);
    setFormOrigin(trigger ? modalOriginFromElement(trigger) : null);
    setFormSession((session) => session + 1);
    setFormOpen(true);
  }

  function toContactInput(draft: ContactDraft): CreateContactInput {
    return {
      name: draft.name,
      person_type:
        draft.personType === "fisica"
          ? "individual"
          : draft.personType === "moral"
            ? "organization"
            : null,
      kind:
        draft.kind === "Cliente" ? "client" : draft.kind === "Proveedor" ? "supplier" : "both",
      email: draft.email || null,
      phone: draft.phone || null,
      rfc: draft.rfc || null,
    };
  }

  async function updateContactDraft(draft: ContactDraft) {
    if (!editingContact) return;

    const { contact } = await updateContact({
      id: editingContact.id,
      ...toContactInput(draft),
    });
    const saved = toContact(contact);

    setContacts((current) => current.map((item) => (item.id === saved.id ? saved : item)));
  }

  async function registerContact(draft: ContactDraft) {
    const { contact } = await createContact(toContactInput(draft));

    setContacts((current) => [...current, toContact(contact)]);
  }

  const clients = contacts.filter(
    (contact) => contact.kind === "Cliente" || contact.kind === "Ambos",
  ).length;
  const suppliers = contacts.filter(
    (contact) => contact.kind === "Proveedor" || contact.kind === "Ambos",
  ).length;
  const countsUnavailable = loadError.length > 0 && contacts.length === 0;
  const stats = [
    {
      label: "Contactos",
      value: countsUnavailable ? "—" : String(contacts.length),
      note: countsUnavailable
        ? "No se pudieron cargar"
        : `${countLabel(clients, "cliente", "clientes")} · ${countLabel(suppliers, "proveedor", "proveedores")}`,
      icon: Users,
    },
    {
      label: "Clientes",
      value: countsUnavailable ? "—" : String(clients),
      note: "a quienes facturas",
      icon: UserRound,
    },
    {
      label: "Proveedores",
      value: countsUnavailable ? "—" : String(suppliers),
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

  const { rows: paginatedContacts, pagination, changeFilter } = usePagination(visibleContacts);

  const viewingContact = contacts.find((contact) => contact.id === viewingContactId) ?? null;

  function openContactDetail(contactId: string) {
    setViewingContactId(contactId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {viewingContact ? (
          <motion.div
            key="contact-detail"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ContactDetail
              contact={viewingContact}
              onBack={() => setViewingContactId(null)}
              onEdit={(trigger) => openEditor(viewingContact, trigger)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="contact-list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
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
          onClick={(event) => openForm(event.currentTarget)}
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
            <AnimatePresence mode="wait" initial={false}>
              {loadingContacts ? (
                <motion.div
                  key={`${stat.label}-loading`}
                  role="status"
                  aria-label={`Cargando ${stat.label.toLocaleLowerCase("es")}`}
                  className="mt-2 space-y-2"
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                >
                  <Skeleton width={48} height={32} radius={8} />
                  <Skeleton width={132} height={12} radius={6} />
                </motion.div>
              ) : (
                <motion.div
                  key={`${stat.label}-loaded`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  <p className="mt-2 font-display text-2xl font-bold tracking-tight">{stat.value}</p>
                  <p className="mt-1 text-xs text-subtle">{stat.note}</p>
                </motion.div>
              )}
            </AnimatePresence>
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

        <AnimatePresence mode="wait" initial={false}>
        {loadingContacts ? (
          <motion.div
            key="contacts-list-loading"
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
          >
            <ContactsTableSkeleton />
          </motion.div>
        ) : loadError && contacts.length === 0 ? (
          <motion.div
            key="contacts-list-error"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
              <p className="font-display text-base font-semibold">No se pudieron cargar los contactos</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-subtle">{loadError}</p>
            </div>
          </motion.div>
        ) : contacts.length === 0 ? (
          <motion.div
            key="contacts-list-empty"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <EmptyContacts onAdd={openForm} />
          </motion.div>
        ) : (
        <motion.div
          key="contacts-list-loaded"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
        <div className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex flex-col border-b border-border gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm sm:max-w-xs">
              <Search className="h-4 w-4 text-faint" />
              <input
                value={query}
                onChange={(event) => changeFilter(setQuery, event.target.value)}
                placeholder="Buscar por nombre..."
                aria-label="Buscar por nombre"
                className="w-full bg-transparent outline-none placeholder:text-faint"
              />
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-2">
              <Select
                label="Todos los tipos"
                compact
                value={kind}
                onValueChange={(value) => changeFilter(setKind, value)}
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
                value={status}
                onValueChange={(value) => changeFilter(setStatus, value)}
                options={[
                  { value: "", label: "Todos los estados" },
                  { value: "Activo", label: "Activo" },
                  { value: "Inactivo", label: "Inactivo" },
                ]}
              />
            </div>
          </div>

          {visibleContacts.length === 0 ? (
            <div className="h-92 border-t border-border px-6 py-14 text-center">
              <p className="font-display text-base font-semibold">Ningún contacto coincide</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-subtle">
                Prueba con otro nombre, tipo o estado.
              </p>
            </div>
          ) : (
            <div className="h-253 lg:h-90 max-w-full overflow-hidden">
              <motion.div
                key={pagination.page}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={fade}
                className="w-full"
              >
                <table className="block w-full text-left text-sm lg:table">
                  <thead className="hidden whitespace-nowrap lg:table-header-group">
                    <tr className="border-b border-border bg-overlay-soft/80 text-[10px] font-medium uppercase tracking-wide text-fain">
                      <th className="px-5 py-3 font-medium">Contacto</th>
                      <th className="px-5 py-3 font-medium">Tipo</th>
                      <th className="px-5 py-3 font-medium">Correo</th>
                      <th className="px-5 py-3 font-medium">Teléfono</th>
                      <th className="px-5 py-3 font-medium">RFC</th>
                      <th className="px-5 py-3 font-medium">Estado</th>
                      <th className="px-3 py-3 font-medium">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="block lg:table-row-group">
                    {paginatedContacts.map((contact, index) => (
                      <tr
                        key={contact.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Ver contacto ${contact.name}`}
                        onClick={() => openContactDetail(contact.id)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            openContactDetail(contact.id);
                          }
                        }}
                        className="relative grid grid-cols-2 border-b border-border items-center gap-x-3 gap-y-3 p-3 transition-colors hover:bg-overlay-soft lg:table-row lg:p-0"
                      >
                        <td className="col-span-2 min-w-0 pr-10 lg:px-5 lg:py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-[11px] font-semibold text-primary">
                              {initials(contact.name)}
                            </span>
                            <span className="whitespace-nowrap text-[12px] font-medium text-foreground">
                              {contact.name}
                            </span>
                          </div>
                        </td>
                        <td className="min-w-0 text-[11px] text-muted-foreground lg:whitespace-nowrap lg:px-5 lg:py-3.5">
                          <span className="mb-1 block text-[9px] font-medium uppercase tracking-wide text-faint lg:hidden">
                            Tipo
                          </span>
                          {contact.kind}
                        </td>
                        <td className="min-w-0 text-[11px] text-muted-foreground lg:whitespace-nowrap lg:px-5 lg:py-3.5">
                          <span className="mb-1 block text-[9px] font-medium uppercase tracking-wide text-faint lg:hidden">
                            Correo
                          </span>
                          {blank(contact.email)}
                        </td>
                        <td className="min-w-0 text-[11px] text-muted-foreground lg:whitespace-nowrap lg:px-5 lg:py-3.5">
                          <span className="mb-1 block text-[9px] font-medium uppercase tracking-wide text-faint lg:hidden">
                            Teléfono
                          </span>
                          {blank(contact.phone)}
                        </td>
                        <td className="min-w-0 text-[11px] text-muted-foreground lg:whitespace-nowrap lg:px-5 lg:py-3.5">
                          <span className="mb-1 block text-[9px] font-medium uppercase tracking-wide text-faint lg:hidden">
                            RFC
                          </span>
                          {blank(contact.rfc)}
                        </td>
                        <td className="min-w-0 text-[11px] lg:whitespace-nowrap lg:px-5 lg:py-3.5">
                          <span className="mb-1 block text-[9px] font-medium uppercase tracking-wide text-faint lg:hidden">
                            Estado
                          </span>
                          <StatusBadge status={contact.status} />
                        </td>
                        <td
                          className="absolute right-3 top-3 z-10 lg:static lg:px-3 lg:py-3.5"
                          onClick={(event) => event.stopPropagation()}
                          onKeyDown={(event) => event.stopPropagation()}
                        >
                          <RowActionsMenu
                            buttonLabel={`Acciones de ${contact.name}`}
                            opensUp={
                              index > 0 || paginatedContacts.length - 1 === index
                            }
                            actions={[
                              {
                                label: "Ver contacto",
                                icon: Eye,
                                onSelect: () => openContactDetail(contact.id),
                              },
                              {
                                label: "Editar",
                                icon: Pencil,
                                onSelect: (trigger) => openEditor(contact, trigger),
                              },
                              contact.status === "Activo"
                                ? { label: "Inactivar", icon: UserMinus, danger: true }
                                : { label: "Activar", icon: UserCheck },
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            </div>
          )}
          <TablePagination pagination={pagination} singular="contacto" plural="contactos" />
        </div>
        </motion.div>
        )}
        </AnimatePresence>
      </section>
          </motion.div>
        )}
      </AnimatePresence>

      <ContactFormDialog
        key={formSession}
        open={formOpen}
        contact={editingContact}
        origin={formOrigin}
        onClose={closeForm}
        onCreate={registerContact}
        onUpdate={updateContactDraft}
      />
    </>
  );
}
