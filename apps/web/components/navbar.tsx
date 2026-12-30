"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight } from "lucide-react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { modalOriginFromElement, type ModalOrigin } from "./auth-modal-shell";
import { Logo } from "./logo";

type NavLink = { href: string; label: string; isPage?: boolean };

const links: NavLink[] = [
  { href: "#features", label: "Funciones" },
  { href: "#producto", label: "Producto" },
  { href: "#precios", label: "Planes" },
  { href: "/docs", label: "Documentación", isPage: true },
];

/** Ancla dentro de la landing (<a>) o ruta a otra página (<Link>). */
function NavItem({
  link,
  className,
  onClick,
  children,
}: {
  link: NavLink;
  className: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  if (link.isPage) {
    return (
      <Link href={link.href} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a href={link.href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}

const heroNavId = "hero-nav";
const heroBarClearance = 48;
const heroNavEntranceDelay = 1.15;
const pillExitDuration = 0.3;
const pillDropDuration = 0.55;

const exitEase = [0.4, 0, 1, 1] as const;
const pillDropEase = [0.16, 1, 0.3, 1] as const;

// Móvil: fija arriba, sin fondo; al hacer scroll se pinta (ver `mobileScrolledClass`).
// Desktop (md): barra del hero dentro del flujo, como antes.
const heroNavClass =
  "fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-5 transition-[background-color,backdrop-filter] duration-300 sm:px-8 md:relative md:inset-x-auto md:top-auto md:z-10 md:mx-auto md:w-full md:transition-none";
const mobileScrolledClass = "bg-black/50 backdrop-blur-md md:bg-transparent md:backdrop-blur-none";
const pillClass =
  "relative mx-auto mt-4 flex h-14 w-[min(900px,calc(100%-2rem))] items-center justify-between rounded-full border border-white/15 bg-black/70 p-2 shadow-lg shadow-black/50 backdrop-blur-md";
const accountLinkClass =
  "btn-glow group flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black";

function AccountLink({ hasSession }: { hasSession: boolean }) {
  const label = hasSession ? "Ir al panel" : "Comenzar gratis";
  const className = accountLinkClass;
  const icon = (
    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
  );

  if (hasSession) {
    return (
      <Link href="/app" className={className}>
        {label}
        {icon}
      </Link>
    );
  }

  return (
    <a href="#precios" className={className}>
      {label}
      {icon}
    </a>
  );
}

function NavLinks({ showUnderline }: { showUnderline: boolean }) {
  return (
    <nav className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1 text-sm font-medium text-neutral-400 md:flex">
      {links.map((link) => (
        <NavItem
          key={link.href}
          link={link}
          className={`group relative px-3.5 py-2 transition-colors hover:text-white ${
            showUnderline ? "" : "rounded-full hover:bg-white/10"
          }`}
        >
          {link.label}
          {showUnderline && (
            <span className="pointer-events-none absolute inset-x-3.5 bottom-1 h-px origin-left scale-x-0 bg-white transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none" />
          )}
        </NavItem>
      ))}
    </nav>
  );
}

// Accesos directos del menú móvil: mismo estilo que los enlaces de la barra del hero.
const menuLinkClass = "mobile-link group relative flex items-center gap-2 py-1 text-2xl font-medium transition-colors";
const menuGrayText = "text-neutral-400 hover:text-white";
const menuWhiteText = "text-white";
const menuUnderline = (
  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none" />
);

/** Tres líneas que GSAP convierte en cruz. Sin animar, es la hamburguesa. */
function BurgerIcon() {
  const line = "burger-line absolute top-1/2 left-1/2 -mt-px -ml-2 h-0.5 w-4 rounded-full bg-current";

  return (
    <span className="relative block h-6 w-6">
      <span className={`${line} burger-top`} style={{ transform: "translateY(-6px)" }} />
      <span className={`${line} burger-middle`} />
      <span className={`${line} burger-bottom`} style={{ transform: "translateY(6px)" }} />
    </span>
  );
}

/** Menú móvil: la hamburguesa se vuelve cruz y el panel entra desde la derecha. */
function MobileMenu({
  hasSession,
  onLogin,
}: {
  hasSession: boolean;
  onLogin: (origin: ModalOrigin) => void;
}) {
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const barButtonRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const burgerTimeline = useRef<gsap.core.Timeline | null>(null);

  // Prepara el fondo transparente y la animación hamburguesa -> cruz.
  useLayoutEffect(() => {
    if (!mounted) return;

    const ctx = gsap.context(() => {
      gsap.set(".menu-backdrop", { opacity: 0 });
      burgerTimeline.current = gsap
        .timeline({ paused: true, defaults: { duration: 0.4, ease: "power3.inOut" } })
        .to(".burger-top", { y: 0, rotate: 45 }, 0)
        .to(".burger-middle", { scaleX: 0, opacity: 0, duration: 0.2 }, 0)
        .to(".burger-bottom", { y: 0, rotate: -45 }, 0);
    }, rootRef);

    return () => ctx.revert();
  }, [mounted]);

  const seconds = (value: number) =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : value;

  function openMenu() {
    const barButton = barButtonRef.current;
    if (!barButton || !rootRef.current) return;

    // El botón de la cruz aparece justo encima del de la barra.
    const rect = barButton.getBoundingClientRect();
    gsap.set(toggleRef.current, {
      top: rect.top,
      right: window.innerWidth - rect.right,
      visibility: "visible",
    });
    gsap.set(barButton, { opacity: 0 });
    gsap.set(panelRef.current, { visibility: "visible" });
    setOpen(true);

    // El fondo hace fade in; los accesos directos entran desde la derecha.
    burgerTimeline.current?.play();
    gsap.to(".menu-backdrop", { opacity: 1, duration: seconds(0.4), ease: "power2.out", overwrite: true });
    gsap.fromTo(
      rootRef.current.querySelectorAll(".mobile-link"),
      { x: 28, opacity: 0 },
      { x: 0, opacity: 1, duration: seconds(0.6), stagger: 0.07, delay: 0.1, ease: "expo.out", overwrite: true },
    );
  }

  const closeMenu = useCallback(() => {
    setOpen(false);

    // Los accesos directos salen, luego el fondo hace fade out.
    burgerTimeline.current?.reverse();
    gsap.to(".mobile-link", { x: 28, opacity: 0, duration: seconds(0.3), stagger: 0.04, ease: "power2.in", overwrite: true });
    gsap.to(".menu-backdrop", {
      opacity: 0,
      duration: seconds(0.35),
      delay: 0.1,
      ease: "power2.inOut",
      overwrite: true,
      onComplete: () => {
        gsap.set([panelRef.current, toggleRef.current], { visibility: "hidden" });
        gsap.set(barButtonRef.current, { clearProps: "opacity" });
      },
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeMenu]);

  return (
    <>
      <button
        ref={barButtonRef}
        type="button"
        aria-label="Abrir menú"
        aria-expanded={open}
        onClick={openMenu}
        className="rounded-full p-2 text-white transition-colors hover:bg-white/10 md:hidden"
      >
        <BurgerIcon />
      </button>

      {mounted &&
        createPortal(
          <div ref={rootRef}>
            <div
              ref={panelRef}
              aria-hidden={!open}
              style={{ visibility: "hidden" }}
              className="fixed inset-0 z-60 flex flex-col md:hidden"
            >
              <div className="menu-backdrop absolute inset-0 bg-black/60 backdrop-blur-md" />

              <div className="relative flex h-16 items-center px-5 sm:px-8">
                <Logo />
              </div>

              <nav className="relative flex flex-1 flex-col items-end justify-start gap-7 px-7 pt-10 text-right sm:px-10">
                {links.map((link) => (
                  <NavItem
                    key={link.href}
                    link={link}
                    onClick={closeMenu}
                    className={`${menuLinkClass} ${menuGrayText}`}
                  >
                    {link.label}
                    {menuUnderline}
                  </NavItem>
                ))}

                <div className="mobile-link my-1 h-px w-full bg-white/10" />

                {hasSession ? (
                  <Link href="/app" onClick={closeMenu} className={`${menuLinkClass} ${menuWhiteText}`}>
                    Ir al panel
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                    {menuUnderline}
                  </Link>
                ) : (
                  <>
                    <a href="#precios" onClick={closeMenu} className={`${menuLinkClass} ${menuWhiteText}`}>
                      Comenzar gratis
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                      {menuUnderline}
                    </a>
                    <button
                      type="button"
                      onClick={(event) => {
                        onLogin(modalOriginFromElement(event.currentTarget));
                        closeMenu();
                      }}
                      className={`${menuLinkClass} ${menuGrayText}`}
                    >
                      Iniciar sesión
                      {menuUnderline}
                    </button>
                  </>
                )}
              </nav>
            </div>

            <button
              ref={toggleRef}
              type="button"
              aria-label="Cerrar menú"
              onClick={closeMenu}
              style={{ visibility: "hidden" }}
              className="fixed z-70 rounded-full p-2 text-white transition-colors hover:bg-white/10 md:hidden"
            >
              <BurgerIcon />
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

function heroBarHasLeft() {
  const heroNav = document.getElementById(heroNavId);
  if (!heroNav) return false;
  return heroNav.getBoundingClientRect().bottom < -heroBarClearance;
}

/** Barra del hero: entra última en la bienvenida, cayendo desde arriba. */
export function HeroNav({
  hasSession,
  onLogin,
}: {
  hasSession: boolean;
  onLogin: (origin: ModalOrigin) => void;
}) {
  const navRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    if (!navRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(navRef.current, {
        y: -72,
        opacity: 0,
        duration: 0.7,
        delay: heroNavEntranceDelay,
        ease: "expo.out",
      });
    }, navRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <div
        id={heroNavId}
        ref={navRef}
        className={`${heroNavClass} ${scrolled ? mobileScrolledClass : ""}`}
      >
        <div className="flex h-16 items-center">
          <Logo />
          <span className="ml-2 text-lg font-bold">Finnancer</span>
        </div>
        <NavLinks showUnderline />
        <div className="hidden md:block">
          <AccountLink hasSession={hasSession} />
        </div>
        <MobileMenu hasSession={hasSession} onLogin={onLogin} />
      </div>
      {/* En móvil la barra es fija: este espacio conserva su altura en el hero. */}
      <div className="h-16 md:hidden" />
    </>
  );
}

/** Header fijo. La píldora entra cuando la barra del hero ya salió de la pantalla. */
export function Navbar({ hasSession }: { hasSession: boolean }) {
  const [showPill, setShowPill] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const userHasScrolled = window.scrollY > 8;
      setShowPill(userHasScrolled && heroBarHasLeft());
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hiddenAbove = { y: -120, opacity: 0 };
  const resting = { y: 0, opacity: 1 };
  const pillState = reduceMotion
    ? { y: 0, opacity: showPill ? 1 : 0 }
    : showPill
      ? resting
      : hiddenAbove;
  const pillTransition = reduceMotion
    ? { duration: 0 }
    : showPill
      ? { duration: pillDropDuration, ease: pillDropEase }
      : { duration: pillExitDuration, ease: exitEase };

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 hidden md:block"
      initial={false}
      animate={pillState}
      transition={pillTransition}
      style={{ pointerEvents: showPill ? "auto" : "none" }}
      aria-hidden={!showPill}
    >
      <div className={pillClass}>
        <div className="flex h-16 items-center">
          <Logo />
          <span className="ml-2 text-lg font-bold">Finnancer</span>
        </div>
        <NavLinks showUnderline={false} />
        <AccountLink hasSession={hasSession} />
      </div>
    </motion.header>
  );
}
