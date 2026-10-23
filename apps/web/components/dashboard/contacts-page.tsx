"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  MinusCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  UserCheck,
  UserMinus,
  UserRound,
  Users,
} from "lucide-react";

import { ContactDetail } from "@/components/dashboard/contact-detail";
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

function ContactMenu({
  contactName,
  status,
  opensUp = false,
  open,
  onOpenChange,
  onEdit,
  onView,
}: {
  contactName: string;
  status: ContactStatus;
  opensUp?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onView: () => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState({ top: 0, bottom: 0, right: 0 });

  const updatePosition = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;

    setPosition({
      top: rect.top,
      bottom: window.innerHeight - rect.bottom,
      right: window.innerWidth - rect.right,
    });
  };

  useEffect(() => {
    setPortalRoot(document.getElementById("app-portal-root"));
  }, []);

  useEffect(() => {
    if (!open) return;

    updatePosition();

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (!buttonRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        onOpenChange(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
        buttonRef.current?.focus();
      }
    }

    function handleScroll() {
      onOpenChange(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open, opensUp]);

  const actions = [
    { label: "Ver contacto", icon: Eye, onSelect: onView },
    { label: "Editar", icon: Pencil, onSelect: onEdit },
    status === "Activo"
      ? { label: "Inactivar", icon: UserMinus, danger: true }
      : { label: "Activar", icon: UserCheck, danger: false },
  ];

  return (
    <>
      <button
        type="button"
        ref={buttonRef}
        aria-label={`Acciones de ${contactName}`}
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className="grid h-9 w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-overlay hover:text-foreground"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {portalRoot &&
        createPortal(
          <div
            ref={menuRef}
            className="pointer-events-none fixed z-50 w-44"
            style={{
              top: opensUp ? undefined : position.top,
              bottom: opensUp ? position.bottom : undefined,
              right: position.right,
            }}
          >
            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5, y: opensUp ? -8 : 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, y: opensUp ? -8 : 8 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  style={{ transformOrigin: opensUp ? "bottom right" : "top right" }}
                  className="pointer-events-auto rounded-xl border border-border bg-surface p-1.5 shadow-2xl"
                >
                  {actions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => {
                        onOpenChange(false);
                        action.onSelect?.();
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-overlay ${
                        action.danger
                          ? "text-red-400"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <action.icon className="h-4 w-4" />
                      {action.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>,
          portalRoot,
        )}
    </>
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
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [viewingContactId, setViewingContactId] = useState<string | null>(null);

  const closeForm = useCallback(() => setFormOpen(false), []);

  useEffect(() => {
    let active = true;

    listContacts()
      .then((records) => {
        if (!active) return;
        const incoming = records.map(toContact);
        setContacts((current) => {
          const ids = new Set(incoming.map((contact) => contact.id));
          return [...incoming, ...current.filter((contact) => !ids.has(contact.id))];
        });
        setLoadError("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(
          error instanceof ApiError ? error.message : "No se pudieron cargar los contactos.",
        );
      })
      .finally(() => {
        if (active) setLoadingContacts(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function openForm() {
    setEditingContact(null);
    setFormSession((session) => session + 1);
    setFormOpen(true);
  }

  function openEditor(contact: Contact) {
    setEditingContact(contact);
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

  const viewingContact = contacts.find((contact) => contact.id === viewingContactId) ?? null;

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
              onEdit={() => openEditor(viewingContact)}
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
            <div className="rounded-2xl border border-border bg-surface px-6 py-14" role="status" aria-label="Cargando contactos">
              <Skeleton width={180} height={16} radius={8} />
              <Skeleton className="mt-3" width={280} height={12} radius={6} />
            </div>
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
              <div className="max-w-full overflow-x-auto">
                <table className="w-full min-w-0 text-left text-sm">
                  <thead>
                    <tr className="border-t border-border text-xs font-medium uppercase tracking-wide text-faint">
                      <th className="px-5 py-3 font-medium">Contacto</th>
                      <th className="px-5 py-3 font-medium">Tipo</th>
                      <th className="px-5 py-3 font-medium">Correo</th>
                      <th className="px-5 py-3 font-medium">Teléfono</th>
                      <th className="px-5 py-3 font-medium">RFC</th>
                      <th className="px-5 py-3 font-medium">Estado</th>
                      <th className="px-3 py-3 font-medium">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {visibleContacts.map((contact, index) => (
                      <tr key={contact.id} className="transition-colors hover:bg-overlay-soft">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-xs font-semibold text-primary">
                              {initials(contact.name)}
                            </span>
                            <span className="whitespace-nowrap font-medium text-foreground">{contact.name}</span>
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
                          <ContactMenu
                            contactName={contact.name}
                            status={contact.status}
                            opensUp={index > 0 || visibleContacts.length - 1 === index}
                            open={openMenuId === contact.id}
                            onOpenChange={(isOpen) => {
                              setOpenMenuId(isOpen ? contact.id : null);
                            }}
                            onEdit={() => openEditor(contact)}
                            onView={() => {
                              setViewingContactId(contact.id);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                          />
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
        onClose={closeForm}
        onCreate={registerContact}
        onUpdate={updateContactDraft}
      />
    </>
  );
}
