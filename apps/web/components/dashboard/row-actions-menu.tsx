"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { MoreHorizontal, type LucideIcon } from "lucide-react";

export type RowAction = {
  label: string;
  icon: LucideIcon;
  /** Recibe el botón "…" de la fila (útil para origen de animaciones GSAP). */
  onSelect?: (trigger: HTMLButtonElement) => void;
  danger?: boolean;
};

const openDurationInSeconds = 0.22;
const closeDurationInSeconds = 0.22;
// Al abrir el recorte avanza rápido para que se alcance a ver el rebote.
const menuOpenEase = "expo.out";
const menuCloseEase = "expo.inOut";

// Rebote al abrir. Sube `bounceEase` (por ejemplo "back.out(6)") para más rebote.
const bounceStartScale = 0.8;
const bounceDurationInSeconds = 0.35;
const bounceEase = "back.out(4)";

const buttonCornerRadiusInPx = 8;
const menuCornerRadiusInPx = 12;
const menuFullyVisibleClipPath = `inset(0px 0px 0px 0px round ${menuCornerRadiusInPx}px)`;

function userPrefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Recorte del menú que deja visible solo un rectángulo del tamaño del botón,
 * pegado a la esquina donde está el botón (arriba a la derecha si el menú abre
 * hacia abajo, abajo a la derecha si abre hacia arriba).
 */
function getClipPathShapedLikeButton(
  menuPanel: HTMLElement,
  triggerButton: HTMLElement,
  opensUp: boolean,
) {
  const hiddenWidth = menuPanel.offsetWidth - triggerButton.offsetWidth;
  const hiddenHeight = menuPanel.offsetHeight - triggerButton.offsetHeight;

  const hiddenFromTop = opensUp ? hiddenHeight : 0;
  const hiddenFromBottom = opensUp ? 0 : hiddenHeight;
  const hiddenFromLeft = hiddenWidth;

  return `inset(${hiddenFromTop}px 0px ${hiddenFromBottom}px ${hiddenFromLeft}px round ${buttonCornerRadiusInPx}px)`;
}

function playOpenAnimation(
  menuPanel: HTMLElement,
  triggerButton: HTMLElement,
  opensUp: boolean,
) {
  const menuItems = Array.from(menuPanel.children);
  const animation = gsap.timeline();

  // El botón original se oculta mientras el menú ocupa su lugar.
  gsap.set(triggerButton, { opacity: 0 });

  if (userPrefersReducedMotion()) return animation;

  const clipPathAtButton = getClipPathShapedLikeButton(menuPanel, triggerButton, opensUp);

  animation
    .fromTo(
      menuPanel,
      { clipPath: clipPathAtButton },
      {
        clipPath: menuFullyVisibleClipPath,
        duration: openDurationInSeconds,
        ease: menuOpenEase,
        // Quitamos el recorte al terminar para que se vea la sombra del menú.
        onComplete: () => {
          gsap.set(menuPanel, { clearProps: "clipPath" });
        },
      },
      0,
    )
    .fromTo(menuPanel, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: "none" }, 0)
    // Rebote: el menú crece un poco de más y se asienta en su tamaño final.
    .fromTo(
      menuPanel,
      {
        scale: bounceStartScale,
        transformOrigin: opensUp ? "100% 100%" : "100% 0%",
      },
      {
        scale: 1,
        duration: bounceDurationInSeconds,
        ease: bounceEase,
        onComplete: () => {
          gsap.set(menuPanel, { clearProps: "transform" });
        },
      },
      0,
    )
    .fromTo(
      menuItems,
      { opacity: 0, y: opensUp ? 6 : -6 },
      { opacity: 1, y: 0, duration: 0.18, stagger: 0.03, ease: "power2.out" },
      0.1,
    );

  return animation;
}

function playCloseAnimation(
  menuPanel: HTMLElement,
  triggerButton: HTMLElement,
  opensUp: boolean,
  onFinished: () => void,
) {
  const menuItems = Array.from(menuPanel.children);

  const showTriggerButtonAgain = () => {
    gsap.set(triggerButton, { clearProps: "opacity" });
    onFinished();
  };

  if (userPrefersReducedMotion()) {
    showTriggerButtonAgain();
    return gsap.timeline();
  }

  const clipPathAtButton = getClipPathShapedLikeButton(menuPanel, triggerButton, opensUp);

  return gsap
    .timeline({ onComplete: showTriggerButtonAgain })
    .to(menuItems, { opacity: 0, duration: 0.08, ease: "power1.in" }, 0)
    .fromTo(
      menuPanel,
      { clipPath: menuFullyVisibleClipPath },
      { clipPath: clipPathAtButton, duration: closeDurationInSeconds, ease: menuCloseEase },
      0,
    )
    .to(menuPanel, { opacity: 0, duration: 0.08, ease: "none" }, closeDurationInSeconds - 0.08);
}

/**
 * Botón de acciones de una fila de tabla (tres puntos) y su menú.
 * Maneja su propio estado de abierto/cerrado.
 */
export function RowActionsMenu({
  buttonLabel,
  actions,
  opensUp = false,
}: {
  buttonLabel: string;
  actions: RowAction[];
  opensUp?: boolean;
}) {
  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const menuAnimationRef = useRef<gsap.core.Timeline | null>(null);
  // Evita cerrar dos veces seguidas (por ejemplo, con varios eventos de scroll).
  const isMenuOpenRef = useRef(false);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // El menú sigue en el DOM mientras corre la animación de cierre.
  const [isMenuInDom, setIsMenuInDom] = useState(false);
  const [menuPortalRoot, setMenuPortalRoot] = useState<HTMLElement | null>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, bottom: 0, right: 0 });

  function openMenu() {
    const triggerButton = triggerButtonRef.current;
    if (!triggerButton) return;

    const buttonRect = triggerButton.getBoundingClientRect();
    setMenuPosition({
      top: buttonRect.top,
      bottom: window.innerHeight - buttonRect.bottom,
      right: window.innerWidth - buttonRect.right,
    });
    setMenuPortalRoot(document.getElementById("app-portal-root"));

    isMenuOpenRef.current = true;
    setIsMenuInDom(true);
    setIsMenuOpen(true);
  }

  function closeMenu() {
    if (!isMenuOpenRef.current) return;
    isMenuOpenRef.current = false;
    setIsMenuOpen(false);

    const menuPanel = menuPanelRef.current;
    const triggerButton = triggerButtonRef.current;
    if (!menuPanel || !triggerButton) {
      setIsMenuInDom(false);
      return;
    }

    menuAnimationRef.current?.kill();
    menuAnimationRef.current = playCloseAnimation(menuPanel, triggerButton, opensUp, () =>
      setIsMenuInDom(false),
    );
  }

  // El menú ya está en el DOM cuando corre este efecto, así que podemos medirlo.
  useLayoutEffect(() => {
    if (!isMenuOpen) return;

    const menuPanel = menuPanelRef.current;
    const triggerButton = triggerButtonRef.current;
    if (!menuPanel || !triggerButton) return;

    menuAnimationRef.current?.kill();
    menuAnimationRef.current = playOpenAnimation(menuPanel, triggerButton, opensUp);
  }, [isMenuOpen, opensUp]);

  useEffect(() => {
    if (!isMenuOpen) return;

    function closeWhenClickingOutsideMenu(event: PointerEvent) {
      if (!menuPanelRef.current?.contains(event.target as Node)) closeMenu();
    }

    function closeWhenPressingEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      closeMenu();
      triggerButtonRef.current?.focus();
    }

    document.addEventListener("pointerdown", closeWhenClickingOutsideMenu);
    document.addEventListener("keydown", closeWhenPressingEscape);
    window.addEventListener("resize", closeMenu);
    window.addEventListener("scroll", closeMenu, true);

    // Limpiar eventos
    return () => {
      document.removeEventListener("pointerdown", closeWhenClickingOutsideMenu);
      document.removeEventListener("keydown", closeWhenPressingEscape);
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
    };
  }, [isMenuOpen, closeMenu]);

  return (
    <>
      <button
        type="button"
        ref={triggerButtonRef}
        aria-label={buttonLabel}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        onClick={openMenu}
        className="grid h-9 w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-overlay hover:text-foreground"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {isMenuInDom &&
        menuPortalRoot &&
        createPortal(
          <div
            className="pointer-events-none fixed z-50 w-44"
            style={{
              top: opensUp ? undefined : menuPosition.top,
              bottom: opensUp ? menuPosition.bottom : undefined,
              right: menuPosition.right,
            }}
          >
            <div
              ref={menuPanelRef}
              role="menu"
              className={`rounded-xl border border-border bg-surface p-1.5 shadow-2xl ${
                isMenuOpen ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              {actions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const trigger = triggerButtonRef.current;
                    // Cierre inmediato para ceder el botón "…" a modales zoom.
                    menuAnimationRef.current?.kill();
                    isMenuOpenRef.current = false;
                    setIsMenuOpen(false);
                    setIsMenuInDom(false);
                    if (trigger) gsap.set(trigger, { clearProps: "opacity" });
                    if (trigger) action.onSelect?.(trigger);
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
            </div>
          </div>,
          menuPortalRoot,
        )}
    </>
  );
}
