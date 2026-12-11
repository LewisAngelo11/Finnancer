"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { X } from "lucide-react";
import type { ModalOrigin } from "../auth-modal-shell";

type ZoomEases = {
  open: ReturnType<typeof CustomEase.create>;
  close: ReturnType<typeof CustomEase.create>;
};

let zoomEases: ZoomEases | null = null;

function getZoomEases(): ZoomEases {
  if (zoomEases) return zoomEases;

  gsap.registerPlugin(CustomEase);

  zoomEases = {
    open: CustomEase.create("finnancer-dash-zoom-open", "M0,0 C0.87,0 0.13,1 1,1"),
    close: CustomEase.create("finnancer-dash-zoom-close", "M0,0 C0.87,0 0.13,1 1,1"),
  };

  return zoomEases;
}

const buttonCornerRadius = 8;
const openDuration = 0.3;
const closeDuration = 0.22;

const surfaceLayoutProps =
  "position,left,top,width,height,borderRadius,opacity,backgroundColor";

type Box = { left: number; top: number; width: number; height: number };

function toBox(rect: ModalOrigin): Box {
  return { left: rect.x, top: rect.y, width: rect.width, height: rect.height };
}

type Parts = {
  overlay: HTMLElement;
  panel: HTMLElement;
  surface: HTMLElement;
  content: HTMLElement;
};

function pinSurfaceToBox(surface: HTMLElement, box: Box) {
  gsap.set(surface, { position: "fixed", ...box });
}

function resetParts({ panel, surface, content }: Parts) {
  gsap.set(surface, { clearProps: surfaceLayoutProps });
  gsap.set(panel, { clearProps: "transform,opacity" });
  gsap.set(content, { clearProps: "transform,opacity" });
}

function playOpen(parts: Parts, origin: ModalOrigin | null, reduceMotion: boolean) {
  const { overlay, panel, surface, content } = parts;
  const timeline = gsap.timeline();

  resetParts(parts);

  const originButton = origin?.element ?? null;
  if (originButton) gsap.set(originButton, { opacity: 0 });
  const buttonStyle = originButton ? getComputedStyle(originButton) : null;
  const surfaceFinalBg = getComputedStyle(surface).backgroundColor || "transparent";
  const buttonBackground = buttonStyle?.backgroundColor ?? surfaceFinalBg;
  const buttonRadius =
    buttonStyle && origin
      ? Math.min(
          parseFloat(buttonStyle.borderTopLeftRadius) || buttonCornerRadius,
          origin.height / 2,
        )
      : buttonCornerRadius;

  if (reduceMotion) {
    gsap.set(overlay, { opacity: 1 });
    return timeline;
  }

  timeline.fromTo(
    overlay,
    { opacity: 0 },
    { opacity: 1, duration: 0.18, ease: "power2.out" },
    0,
  );

  if (!origin) {
    timeline.fromTo(
      panel,
      { opacity: 0, y: 16, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: getZoomEases().open },
      0,
    );
    return timeline;
  }

  const finalBox = toBox(panel.getBoundingClientRect());
  const finalRadius = parseFloat(getComputedStyle(surface).borderTopLeftRadius) || 0;

  pinSurfaceToBox(surface, toBox(origin));

  timeline
    .fromTo(
      surface,
      {
        borderRadius: buttonRadius,
        backgroundColor: buttonBackground,
        opacity: originButton ? 1 : 0,
      },
      {
        ...finalBox,
        borderRadius: finalRadius,
        backgroundColor: surfaceFinalBg,
        opacity: 1,
        duration: openDuration,
        ease: getZoomEases().open,
        onComplete: () => {
          gsap.set(surface, { clearProps: surfaceLayoutProps });
        },
      },
      0,
    )
    .fromTo(
      content,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.1, ease: "power2.out" },
      0.2,
    );

  return timeline;
}

function playClose(
  parts: Parts,
  origin: ModalOrigin | null,
  reduceMotion: boolean,
  onDone: () => void,
) {
  const { overlay, panel, surface, content } = parts;
  const originButton = origin?.element ?? null;

  const showOriginButtonAgain = () => {
    if (originButton) gsap.set(originButton, { clearProps: "opacity" });
    onDone();
  };

  if (reduceMotion) {
    showOriginButtonAgain();
    return gsap.timeline();
  }

  const timeline = gsap.timeline({ onComplete: showOriginButtonAgain });

  if (!origin) {
    timeline
      .to(panel, { opacity: 0, y: 8, scale: 0.96, duration: 0.15, ease: "power2.in" }, 0)
      .to(overlay, { opacity: 0, duration: 0.15, ease: "power1.in" }, 0);
    return timeline;
  }

  const buttonStyle = originButton ? getComputedStyle(originButton) : null;
  const surfaceFinalBg = getComputedStyle(surface).backgroundColor || "transparent";
  const buttonBackground = buttonStyle?.backgroundColor ?? surfaceFinalBg;
  const buttonRadius = buttonStyle
    ? Math.min(
        parseFloat(buttonStyle.borderTopLeftRadius) || buttonCornerRadius,
        origin.height / 2,
      )
    : buttonCornerRadius;

  pinSurfaceToBox(surface, toBox(panel.getBoundingClientRect()));

  timeline
    .to(content, { opacity: 0, duration: 0.08, ease: "power1.in" }, 0)
    .to(
      surface,
      {
        ...toBox(origin),
        borderRadius: buttonRadius,
        backgroundColor: buttonBackground,
        duration: closeDuration,
        ease: getZoomEases().close,
      },
      0,
    )
    .to(surface, { opacity: 0, duration: 0.08, ease: "none" }, closeDuration - 0.08)
    .to(overlay, { opacity: 0, duration: 0.2, ease: "power1.in" }, 0.05);

  return timeline;
}

type GsapZoomModalShellProps = {
  open: boolean;
  onClose: () => void;
  origin?: ModalOrigin | null;
  labelledBy: string;
  children: ReactNode;
  panelClassName?: string;
  /** Si false, el contenido puede renderizar su propio botón de cierre. */
  showCloseButton?: boolean;
};

/**
 * Modal con la misma animación zoom del Auth: la superficie crece desde el
 * botón de origen hasta el panel centrado (y se encoge al cerrar).
 */
export function GsapZoomModalShell({
  open,
  onClose,
  origin = null,
  labelledBy,
  children,
  panelClassName = "relative h-dvh w-full sm:h-auto sm:max-w-lg",
  showCloseButton = true,
}: GsapZoomModalShellProps) {
  const [rendered, setRendered] = useState(open);
  if (open && !rendered) setRendered(true);

  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  useLayoutEffect(() => {
    if (!rendered) return;

    const overlay = overlayRef.current;
    const panel = panelRef.current;
    const surface = surfaceRef.current;
    const content = contentRef.current;
    if (!overlay || !panel || !surface || !content) return;

    const parts = { overlay, panel, surface, content };
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const timeline = open
      ? playOpen(parts, origin, reduceMotion)
      : playClose(parts, origin, reduceMotion, () => setRendered(false));

    return () => {
      timeline.kill();
    };
  }, [open, rendered, origin]);

  if (typeof document === "undefined" || !rendered) return null;

  const portalRoot =
    document.getElementById("app-portal-root") ?? document.body;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      className={`fixed inset-0 z-70 flex items-end justify-center p-0 sm:items-center sm:p-6 ${
        open ? "" : "pointer-events-none"
      }`}
    >
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-background/75 backdrop-blur-sm"
        onClick={onClose}
      />

      <div ref={panelRef} className={panelClassName}>
        <div
          ref={surfaceRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden border-0 bg-surface shadow-2xl sm:rounded-3xl sm:border sm:border-border"
        />

        <div
          ref={contentRef}
          className="relative flex h-full max-h-dvh w-full flex-col overflow-y-auto bg-transparent sm:h-auto sm:max-h-[calc(100dvh-3rem)]"
        >
          {showCloseButton ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-border text-subtle transition-colors hover:bg-overlay hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
          {children}
        </div>
      </div>
    </div>,
    portalRoot,
  );
}
