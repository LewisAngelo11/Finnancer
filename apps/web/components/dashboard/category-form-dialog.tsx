"use client";

import { Pencil, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";
const inputClasses =
  "w-full rounded-xl border border-border bg-overlay px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus:border-primary/50";

export type TipoCategoria = "Ingreso" | "Gasto";

export type Categoria = {
  nombre: string;
  descripcion?: string;
  tipo: TipoCategoria;
};

export type CategoryDialogMode = "crear" | "editar" | "ver";

const copy: Record<CategoryDialogMode, { title: string; subtitle: string }> = {
  crear: { title: "Agregar categoría", subtitle: "Registra un categoría nueva." },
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
};

export function CategoryFormDialog({
  tipoCategoria,
  open,
  onClose,
  mode = "crear",
  categoria,
}: CategoryFormDialogProp) {
  const readOnly = mode === "ver";
  const readOnlyClasses = readOnly ? "cursor-default" : "";

  return (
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
            onClick={onClose}
            className="absolute inset-0 bg-background/75 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative max-h-full w-full overflow-y-auto border border-border bg-surface shadow-2xl sm:max-w-2xl sm:rounded-3xl"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface px-5 py-5 sm:px-7">
              <div>
                <h2 className="font-display text-xl font-bold">{copy[mode].title}</h2>
                <p className="mt-1 text-sm text-subtle">{copy[mode].subtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border text-subtle transition-colors hover:bg-overlay hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X className="h-4 w-4" />
              </button>

            </div>
            <form action="" noValidate className="p-5 sm:p-7">
              <div className="space-y-5">
                <div className="space-y-8 ">
                  <FieldLabel htmlFor="category-name">Nombre de la categoría</FieldLabel>
                  <input
                    id="category-name"
                    maxLength={120}
                    placeholder="Nombre de la nueva categoría"
                    className={`${inputClasses} ${readOnlyClasses}`}
                    defaultValue={categoria?.nombre}
                    readOnly={readOnly}
                  />
                </div>
                <div className="space-y-8">
                  <FieldLabel htmlFor="category-type">Tipo de la categoría</FieldLabel>
                  <input
                    id="category-type"
                    placeholder="Tipo de la categoría"
                    className={`${inputClasses} cursor-not-allowed opacity-70`}
                    value={categoria?.tipo ?? tipoCategoria}
                    disabled
                  />
                </div>
                <div className="space-y-8">
                  <FieldLabel htmlFor="category-description" note="opcional">Descripción de la cataegoría</FieldLabel>
                  <textarea
                    id="category-description"
                    className={`${inputClasses} resize-none ${readOnlyClasses}`}
                    placeholder={readOnly ? "Sin descripción" : "Ingrese una breve descricpión de la categoría nueva"}
                    defaultValue={categoria?.descripcion}
                    readOnly={readOnly}
                  />
                </div>
              </div>
              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {readOnly ? "Cerrar" : "Cancelar"}
                </button>
                {!readOnly && (
                  <button
                    type="submit"
                    className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {mode === "editar" ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    {mode === "editar" ? "Guardar cambios" : "Crear categoría"}
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
