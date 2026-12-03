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
import type { ModalOrigin } from "./auth-modal-shell";

type ZoomEases = {
  open: ReturnType<typeof CustomEase.create>;
  close: ReturnType<typeof CustomEase.create>;
};

let zoomEases: ZoomEases | null = null;

function getZoomEases(): ZoomEases {
  if (zoomEases) return zoomEases;

  gsap.registerPlugin(CustomEase);

  const created: ZoomEases = {
    open: CustomEase.create("finnancer-zoom-open", "M0,0 C0.87,0 0.13,1 1,1"),
    close: CustomEase.create("finnancer-zoom-close", "M0,0 C0.87,0 0.13,1 1,1"),
  };

  zoomEases = created;
  return created;
}

const buttonCornerRadius = 8;
const openDuration = 0.3;
const closeDuration = 0.22;

const surfaceLayoutProps =
  "position,left,top,width,height,borderRadius,opacity,backgroundColor";
const modalBackground = "rgba(0,0,0,0.6)";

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
  const buttonBackground = buttonStyle?.backgroundColor ?? modalBackground;
  // Pill buttons (rounded-full) report a huge computed radius; cap it at
  // half the button height so the corner morphs smoothly instead of snapping.
  const buttonRadius =
    buttonStyle && origin
      ? Math.min(parseFloat(buttonStyle.borderTopLeftRadius) || buttonCornerRadius, origin.height / 2)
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
    timeline
      .fromTo(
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
        // With a real button, the surface IS the button morphing (opacity 1).
        // Without one, keep the old fade-in from nothing.
        opacity: originButton ? 1 : 0,
      },
      {
        ...finalBox,
        borderRadius: finalRadius,
        backgroundColor: modalBackground,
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
  const buttonBackground = buttonStyle?.backgroundColor ?? modalBackground;
  const buttonRadius = buttonStyle
    ? Math.min(parseFloat(buttonStyle.borderTopLeftRadius) || buttonCornerRadius, origin.height / 2)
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

type GsapAuthModalShellProps = {
  open: boolean;
  onClose: () => void;
  origin?: ModalOrigin | null;
  children: ReactNode;
};

export function GsapAuthModalShell({
  open,
  onClose,
  origin = null,
  children,
}: GsapAuthModalShellProps) {
  // El modal sigue montado mientras corre la animación de cierre.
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

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
      className={`fixed inset-0 z-999 flex flex-col sm:grid sm:place-items-center sm:p-4 ${
        open ? "" : "pointer-events-none"
      }`}
    >
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        className="relative h-full w-full sm:h-auto sm:max-w-md lg:max-w-xl"
      >
        <div
          ref={surfaceRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden border border-white/10 bg-black/60 shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8)] backdrop-blur-md sm:rounded-3xl"
        >
          <div className="bg-grid-dark absolute inset-0 opacity-40" />
        </div>

        <div
          ref={contentRef}
          className="relative flex h-full w-full flex-col overflow-y-auto p-6 sm:block sm:h-auto sm:overflow-visible sm:p-9 lg:px-12 lg:py-12"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/10 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="relative flex flex-1 flex-col justify-center sm:mx-auto sm:block sm:w-full sm:max-w-94">
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
