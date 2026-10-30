"use client";

import { Loader2, Pencil, Plus, X } from "lucide-react";
import { useEffect, useState, type SubmitEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";

import { ApiError } from "@/lib/services/api";
import { type CategoryRecord } from "@/lib/services/categories";

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";
const inputClasses =
  "w-full rounded-xl border border-border bg-overlay px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus:border-primary/50";
const hintClasses = "mt-2 text-xs leading-relaxed text-subtle";

export type TipoCategoria = "Ingreso" | "Gasto";

export type Categoria = {
  id?: string;
  nombre: string;
  descripcion?: string;
  tipo: TipoCategoria;
};

export type CategoryDraft = {
  id?: string;
  nombre: string;
  descripcion: string;
};

export function categoriaFromRecord(record: CategoryRecord): Categoria {
  return {
    id: record.id,
    nombre: record.name,
    descripcion: record.description ?? undefined,
    tipo: record.type === "income" ? "Ingreso" : "Gasto",
  };
}

export type CategoryDialogMode = "crear" | "editar" | "ver";

const copy: Record<CategoryDialogMode, { title: string; subtitle: string }> = {
  crear: { title: "Agregar categoría", subtitle: "Registra una categoría nueva." },
  editar: { title: "Editar categoría", subtitle: "Actualiza los datos de la categoría." },
  ver: { title: "Detalle de categoría", subtitle: "Información de la categoría." },
};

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

type CategoryFormDialogProp = {
  tipoCategoria: TipoCategoria;
  open: boolean;
  onClose: () => void;
  mode?: CategoryDialogMode;
  categoria?: Categoria;
  onCreate?: (draft: CategoryDraft) => Promise<void>;
  onEdit?: (draft: CategoryDraft) => Promise<void>;
};

export function CategoryFormDialog({
  tipoCategoria,
  open,
  onClose,
  mode = "crear",
  categoria,
  onCreate,
  onEdit
}: CategoryFormDialogProp) {
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const [idCategory, setIdCategory] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameError, setNameError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);
  const readOnly = mode === "ver";
  const readOnlyClasses = readOnly ? "cursor-default" : "";

  function resetForm() {
    setName("");
    setDescription("");
    setNameError("");
    setSubmitError("");
  }

  function closeForm() {
    resetForm()
    onClose();
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !onCreate || !onEdit) return;

    const nextName = name.trim();
    const nextDescription = description.trim();

    if (!nextName) {
      setNameError("Escribe el nombre de la categoría.");
      return;
    }
    setSaving(true);

    try {
      if (mode === "crear") {
        await onCreate({ nombre: nextName, descripcion: nextDescription });
      } else {
        await onEdit({ id: idCategory, nombre: nextName, descripcion: nextDescription });
      }
      closeForm();
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : mode === "crear" 
            ? "No se pudo registrar la categoría."
            : "No se pudo actualizar la categoría.",
      );
    } finally {
      resetForm(); // Resetear el formulario
      setSaving(false);
    }
  }

  if (open && portalRoot === null && typeof document !== "undefined") {
    const root = document.getElementById("app-portal-root");
    if (root) setPortalRoot(root);
  }

  useEffect(() => {
    setIdCategory(categoria?.id ?? "")
    setName(categoria?.nombre ?? "");
    setDescription(categoria?.descripcion ?? "");
    setNameError("");
    setSubmitError("");
  }, [categoria, mode])

  const dialog = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-60 flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            aria-label="Cerrar formulario"
            onClick={saving ? undefined : closeForm}
            className="absolute inset-0 bg-background/75 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative h-dvh max-h-dvh w-full overflow-y-auto border border-border bg-surface shadow-2xl sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-2xl sm:rounded-3xl"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface px-5 py-5 sm:px-7">
              <div>
                <h2 className="font-display text-xl font-bold">{copy[mode].title}</h2>
                <p className="mt-1 text-sm text-subtle">{copy[mode].subtitle}</p>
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
              <div className="space-y-5">
                <div>
                  <FieldLabel htmlFor="category-name">Nombre</FieldLabel>
                  <input
                    id="category-name"
                    maxLength={120}
                    placeholder="Nombre de la categoría"
                    className={`${inputClasses} ${readOnlyClasses}`}
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (nameError) setNameError("");
                    }}
                    readOnly={readOnly}
                    aria-invalid={nameError ? true : undefined}
                  />
                  <AnimatePresence mode="wait">
                    {nameError ? (
                      <motion.p
                        key="name-error"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.08, ease: "easeOut" }}
                        role="alert"
                        className="mt-2 text-sm text-red-400"
                      >
                        {nameError}
                      </motion.p>
                    ) : (
                      <motion.p
                        key="name-hint"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.08, ease: "easeOut" }}
                        className={hintClasses}
                      >
                        Nombre con el que aparecerá al clasificar un movimiento. Hasta 120 caracteres.
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
                <div className="sm:max-w-xs">
                  <FieldLabel htmlFor="category-type">Tipo</FieldLabel>
                  <input
                    id="category-type"
                    placeholder="Tipo de la categoría"
                    className={`${inputClasses} cursor-not-allowed opacity-70`}
                    value={categoria?.tipo ?? tipoCategoria}
                    disabled
                  />
                  <p className={hintClasses}>
                    Se asigna según el apartado desde el que la creas y queda fijo.
                  </p>
                </div>
                <div>
                  <FieldLabel htmlFor="category-description" note="opcional">Descripción</FieldLabel>
                  <textarea
                    id="category-description"
                    rows={3}
                    maxLength={280}
                    className={`${inputClasses} resize-none ${readOnlyClasses}`}
                    placeholder={readOnly ? "Sin descripción" : "Para qué se usa esta categoría"}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    readOnly={readOnly}
                  />
                  <p className={hintClasses}>
                    Aclara para qué se usa. Hasta 280 caracteres.
                  </p>
                </div>
              </div>
              {submitError ? (
                <p role="alert" className="mt-5 text-sm text-red-400">{submitError}</p>
              ) : null}
              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {readOnly ? "Cerrar" : "Cancelar"}
                </button>
                {!readOnly && (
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
                        {mode === "editar" ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        {mode === "editar" ? "Guardar cambios" : "Crear categoría"}
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (!portalRoot) return null;

  return createPortal(dialog, portalRoot);
}
