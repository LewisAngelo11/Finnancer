"use client";

import { useId, useState, type SubmitEvent } from "react";
import { Loader2, Pencil, Plus, X } from "lucide-react";

import { Select } from "@/components/ui/select";
import { ApiError } from "@/lib/services/api";
import type { ModalOrigin } from "@/components/auth-modal-shell";
import { GsapZoomModalShell } from "@/components/dashboard/gsap-zoom-modal-shell";

export type ContactKind = "Cliente" | "Proveedor" | "Ambos";
export type PersonType = "" | "fisica" | "moral";

export type ContactDraft = {
  name: string;
  personType: PersonType;
  kind: ContactKind;
  email: string;
  phone: string;
  rfc: string;
};

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";
const inputClasses =
  "w-full rounded-xl border border-border bg-overlay px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus:border-primary/50";
const hintClasses = "mt-2 text-xs leading-relaxed text-subtle";

const personTypeOptions = [
  { value: "", label: "Sin especificar" },
  { value: "fisica", label: "Persona física" },
  { value: "moral", label: "Persona moral" },
];

const contactKindOptions = [
  { value: "Cliente", label: "Cliente" },
  { value: "Proveedor", label: "Proveedor" },
  { value: "Ambos", label: "Ambos" },
];

function FieldLabel({
  htmlFor,
  children,
  note,
}: {
  htmlFor: string;
  children: string;
  note?: string;
}) {
  return (
    <label htmlFor={htmlFor} className={labelClasses}>
      {children}
      {note ? <span className="normal-case tracking-normal text-faint"> · {note}</span> : null}
    </label>
  );
}

export function ContactFormDialog({
  open,
  contact = null,
  origin = null,
  onClose,
  onCreate,
  onUpdate,
}: {
  open: boolean;
  contact?: ContactDraft | null;
  origin?: ModalOrigin | null;
  onClose: () => void;
  onCreate: (contact: ContactDraft) => Promise<void>;
  onUpdate?: (contact: ContactDraft) => Promise<void>;
}) {
  const editing = contact !== null;
  const titleId = useId();
  const [name, setName] = useState(contact?.name ?? "");
  const [personType, setPersonType] = useState<PersonType>(contact?.personType ?? "");
  const [kind, setKind] = useState<ContactKind | "">(contact?.kind ?? "");
  const [email, setEmail] = useState(contact?.email ?? "");
  const [phone, setPhone] = useState(contact?.phone ?? "");
  const [rfc, setRfc] = useState(contact?.rfc ?? "");
  const [nameError, setNameError] = useState("");
  const [kindError, setKindError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  function closeForm() {
    if (saving) return;
    onClose();
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const nextName = name.trim();
    const nextEmail = email.trim();
    let valid = true;

    if (!nextName) {
      setNameError("Escribe el nombre o la razón social.");
      valid = false;
    } else {
      setNameError("");
    }

    if (!kind) {
      setKindError("Elige si es cliente, proveedor o ambos.");
      valid = false;
    } else {
      setKindError("");
    }

    if (nextEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      setEmailError("Escribe un correo válido.");
      valid = false;
    } else {
      setEmailError("");
    }

    if (!valid || !kind) return;

    setSaving(true);
    setSubmitError("");

    const draft: ContactDraft = {
      name: nextName,
      personType,
      kind,
      email: nextEmail,
      phone: phone.trim(),
      rfc: rfc.trim().toLocaleUpperCase("es"),
    };

    try {
      if (editing) {
        await onUpdate?.(draft);
      } else {
        await onCreate(draft);
      }
      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : editing
            ? "No se pudo editar el contacto."
            : "No se pudo registrar el contacto.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <GsapZoomModalShell
      open={open}
      onClose={closeForm}
      origin={origin}
      labelledBy={titleId}
      showCloseButton={false}
      panelClassName="relative h-dvh w-full sm:h-auto sm:max-w-2xl"
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface px-5 py-5 sm:rounded-t-3xl sm:px-7">
        <div>
          <h2 id={titleId} className="font-display text-xl font-bold">
            {editing ? "Editar contacto" : "Agregar contacto"}
          </h2>
          <p className="mt-1 text-sm text-subtle">
            {editing
              ? "Actualiza los datos de este contacto."
              : "Registra un cliente, un proveedor o ambos."}
          </p>
        </div>
        <button
          type="button"
          onClick={closeForm}
          disabled={saving}
          aria-label="Cerrar"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border text-subtle transition-colors hover:bg-overlay hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-7">
              <div className="space-y-8">
                <section>
                  <h3 className="font-display text-sm font-semibold">Información general</h3>
                  <p className="mt-1 text-sm text-subtle">
                    Identifica al contacto y su relación comercial.
                  </p>
                  <div className="mt-4 space-y-5">
                    <div>
                      <FieldLabel htmlFor="contact-name">Nombre o razón social</FieldLabel>
                      <input
                        id="contact-name"
                        value={name}
                        onChange={(event) => {
                          setName(event.target.value);
                          if (nameError) setNameError("");
                        }}
                        maxLength={120}
                        placeholder="Nombre de la persona o empresa"
                        aria-invalid={nameError ? true : undefined}
                        className={inputClasses}
                      />
                      {nameError ? (
                        <p role="alert" className="mt-2 text-sm text-red-400">
                          {nameError}
                        </p>
                      ) : (
                        <p className={hintClasses}>Nombre completo de la persona o denominación de la empresa.</p>
                      )}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <FieldLabel htmlFor="contact-person-type" note="recomendado">
                          Tipo de persona
                        </FieldLabel>
                        <Select
                          id="contact-person-type"
                          label="Tipo de persona"
                          defaultValue={personType}
                          onValueChange={(value) => setPersonType(value as PersonType)}
                          options={personTypeOptions}
                        />
                        <p className={hintClasses}>
                          Persona física o persona moral. Más adelante ayudará con los datos fiscales.
                        </p>
                      </div>
                      <div>
                        <FieldLabel htmlFor="contact-kind">Tipo de contacto</FieldLabel>
                        <Select
                          id="contact-kind"
                          label="Elige un tipo"
                          defaultValue={kind}
                          required
                          onValueChange={(value) => {
                            setKind(value as ContactKind);
                            if (kindError) setKindError("");
                          }}
                          options={contactKindOptions}
                        />
                        {kindError ? (
                          <p role="alert" className="mt-2 text-sm text-red-400">
                            {kindError}
                          </p>
                        ) : (
                          <p className={hintClasses}>Cliente, proveedor o ambos.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="border-t border-border pt-6">
                  <h3 className="font-display text-sm font-semibold">Información de contacto</h3>
                  <p className="mt-1 text-sm text-subtle">
                    Facilita la comunicación con la persona o empresa.
                  </p>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <div>
                      <FieldLabel htmlFor="contact-email" note="opcional">
                        Correo electrónico
                      </FieldLabel>
                      <input
                        id="contact-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          if (emailError) setEmailError("");
                        }}
                        maxLength={120}
                        placeholder="correo@empresa.mx"
                        aria-invalid={emailError ? true : undefined}
                        className={inputClasses}
                      />
                      {emailError ? (
                        <p role="alert" className="mt-2 text-sm text-red-400">
                          {emailError}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <FieldLabel htmlFor="contact-phone" note="opcional">
                        Teléfono
                      </FieldLabel>
                      <input
                        id="contact-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        maxLength={40}
                        placeholder="55 0000 0000"
                        className={inputClasses}
                      />
                    </div>
                  </div>
                </section>

                <section className="border-t border-border pt-6">
                  <h3 className="font-display text-sm font-semibold">Información fiscal</h3>
                  <p className="mt-1 text-sm text-subtle">
                    Prepara el contacto para cuando emitas facturas.
                  </p>
                  <div className="mt-4">
                    <FieldLabel htmlFor="contact-rfc" note="opcional">
                      RFC
                    </FieldLabel>
                    <input
                      id="contact-rfc"
                      value={rfc}
                      onChange={(event) => {
                        const next = event.target.value
                          .toLocaleUpperCase("es")
                          .replace(/[^A-ZÑ&\d]/g, "")
                          .slice(0, 13);
                        setRfc(next);
                      }}
                      maxLength={13}
                      placeholder="XAXX010101000"
                      spellCheck={false}
                      className={`${inputClasses} uppercase`}
                    />
                    <p className={hintClasses}>
                      Identificador fiscal. 12 caracteres en persona moral y 13 en persona física.
                    </p>
                  </div>
                </section>
              </div>

              {submitError ? (
                <p role="alert" className="mt-5 text-sm text-red-400">
                  {submitError}
                </p>
              ) : null}

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      {editing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      {editing ? "Editar contacto" : "Agregar contacto"}
                    </>
                  )}
                </button>
              </div>
            </form>
    </GsapZoomModalShell>
  );
}
