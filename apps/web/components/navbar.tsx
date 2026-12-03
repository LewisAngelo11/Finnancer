"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Logo } from "./logo";

const links = [
  { href: "#features", label: "Funciones" },
  { href: "#producto", label: "Producto" },
  { href: "#precios", label: "Precios" },
];

const heroNavId = "hero-nav";
const heroBarClearance = 48;
const heroNavEntranceDelay = 2.1;
const pillExitDuration = 0.3;
const pillDropDuration = 0.55;

const exitEase = [0.4, 0, 1, 1] as const;
const pillDropEase = [0.16, 1, 0.3, 1] as const;
const entranceEase = [0.22, 1, 0.36, 1] as const;

const heroNavClass =
  "relative z-10 mx-auto flex h-16 w-full items-center justify-between px-5 sm:px-8";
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
        <a
          key={link.href}
          href={link.href}
          className={`group relative px-3.5 py-2 transition-colors hover:text-white ${
            showUnderline ? "" : "rounded-full hover:bg-white/10"
          }`}
        >
          {link.label}
          {showUnderline && (
            <span className="pointer-events-none absolute inset-x-3.5 bottom-1 h-px origin-left scale-x-0 bg-white transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none" />
          )}
        </a>
      ))}
    </nav>
  );
}

function heroBarHasLeft() {
  const heroNav = document.getElementById(heroNavId);
  if (!heroNav) return false;
  return heroNav.getBoundingClientRect().bottom < -heroBarClearance;
}

/** Barra del hero. Vive en el flujo de la sección, no es un header fijo. */
export function HeroNav({ hasSession }: { hasSession: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      id={heroNavId}
      className={heroNavClass}
      initial={reduceMotion ? false : { opacity: 0, y: -80 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: heroNavEntranceDelay, ease: entranceEase }}
    >
      <Logo />
      <NavLinks showUnderline />
      <AccountLink hasSession={hasSession} />
    </motion.div>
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
      className="fixed inset-x-0 top-0 z-50"
      initial={false}
      animate={pillState}
      transition={pillTransition}
      style={{ pointerEvents: showPill ? "auto" : "none" }}
      aria-hidden={!showPill}
    >
      <div className={pillClass}>
        <Logo />
        <NavLinks showUnderline={false} />
        <AccountLink hasSession={hasSession} />
      </div>
    </motion.header>
  );
}
