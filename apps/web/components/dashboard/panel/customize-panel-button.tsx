"use client";

import { useId, useState, type MouseEvent } from "react";
import { SlidersHorizontal } from "lucide-react";

import {
  modalOriginFromElement,
  type ModalOrigin,
} from "../../auth-modal-shell";
import { GsapZoomModalShell } from "../gsap-zoom-modal-shell";

export function CustomizePanelButton() {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<ModalOrigin | null>(null);

  function handleOpen(event: MouseEvent<HTMLButtonElement>) {
    setOrigin(modalOriginFromElement(event.currentTarget));
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="flex items-center gap-2 rounded-full border border-border bg-overlay px-4 py-2 text-sm font-medium transition-colors hover:bg-overlay-strong hover:text-foreground"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Personalizar panel
      </button>

      <GsapZoomModalShell
        open={open}
        onClose={handleClose}
        origin={origin}
        labelledBy={titleId}
        panelClassName="relative h-dvh w-full sm:h-auto sm:max-w-[38.4rem]"
      >
        <div className="border-b border-border px-5 py-5 pr-14 sm:px-7">
          <h2
            id={titleId}
            className="font-display text-xl font-bold tracking-tight"
          >
            Personalizar panel
          </h2>
          <p className="mt-1 text-sm text-subtle">
            Configura los KPIs y widgets de tu resumen financiero.
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-5 p-5 sm:flex-none sm:p-7">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-overlay px-4 py-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-overlay-strong text-foreground">
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                Pronto estará disponible
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-subtle">
                Pronto estará habilitada la personalización del panel de
                control.
              </p>
            </div>
          </div>

          <div className="mt-auto flex flex-col-reverse gap-3 pt-1 sm:mt-0 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="btn-glow inline-flex items-center justify-center rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
            >
              Entendido
            </button>
          </div>
        </div>
      </GsapZoomModalShell>
    </>
  );
}
