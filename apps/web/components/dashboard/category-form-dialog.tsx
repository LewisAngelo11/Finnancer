"use client";

import { Loader2, Pencil, Plus } from "lucide-react";
import { useId, useState, type SubmitEvent } from "react";

import { Select } from "@/components/ui/select";
import { ApiError } from "@/lib/services/api";
import {
  categoryTypes,
  isCategoryType,
  type CategoryRecord,
  type CreateCategoryInput,
} from "@/lib/services/categories";
import type { ModalOrigin } from "../auth-modal-shell";
import { GsapZoomModalShell } from "./gsap-zoom-modal-shell";

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";
const inputClasses =
  "w-full rounded-xl border border-border bg-overlay px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus:border-primary/50";

type CategoryFormDialogProps = {
  open: boolean;
  category: CategoryRecord | null;
  origin: ModalOrigin;
  onClose: () => void;
  onSave: (input: CreateCategoryInput) => Promise<void>;
};

export function CategoryFormDialog({
  open,
  category,
  origin,
  onClose,
  onSave,
}: CategoryFormDialogProps) {
  const titleId = useId();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [type, setType] = useState<string>(category?.type ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const Icon = category ? Pencil : Plus;

  function closeForm() {
    if (!saving) onClose();
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!name.trim()) {
      setError("Escribe el nombre de la categoría.");
      return;
    }
    if (!isCategoryType(type)) {
      setError("Elige Ingreso o Gasto.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSave({ name: name.trim(), description: description.trim() || null, type });
      onClose();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : "No se pudo guardar la categoría.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <GsapZoomModalShell open={open} onClose={closeForm} origin={origin} labelledBy={titleId}>
      <div className="border-b border-border px-5 py-5 pr-16 sm:pl-7">
        <h2 id={titleId} className="font-display text-xl font-bold">
          {category ? "Editar categoría" : "Agregar categoría"}
        </h2>
        <p className="mt-1 text-sm text-subtle">
          {category ? "Actualiza el nombre o la descripción." : "Crea una categoría para este espacio."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-7">
        <div>
          <label htmlFor="category-name" className={labelClasses}>Nombre</label>
          <input
            id="category-name"
            required
            maxLength={120}
            placeholder="Nombre de la categoría"
            className={inputClasses}
            value={name}
            disabled={saving}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="category-type" className={labelClasses}>Tipo</label>
          <Select
            id="category-type"
            label="Tipo de categoría"
            required
            value={type}
            options={categoryTypes}
            onValueChange={setType}
            disabled={saving || category !== null}
          />
        </div>
        <div>
          <label htmlFor="category-description" className={labelClasses}>
            Descripción <span className="normal-case tracking-normal text-faint">· opcional</span>
          </label>
          <textarea
            id="category-description"
            rows={3}
            maxLength={280}
            className={`${inputClasses} resize-none`}
            placeholder="Para qué se usa esta categoría"
            value={description}
            disabled={saving}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeForm}
            disabled={saving}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
            {saving ? "Guardando…" : category ? "Guardar cambios" : "Crear categoría"}
          </button>
        </div>
      </form>
    </GsapZoomModalShell>
  );
}
