"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "./logo";

const links = [
  { href: "#features", label: "Funciones" },
  { href: "#producto", label: "Producto" },
  { href: "#precios", label: "Precios" },
];

export function Navbar({ hasSession }: { hasSession: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          className={`mx-auto flex h-14 items-center justify-between rounded-full p-2 transition-all duration-500 ${
            scrolled
              ? "mt-5 w-[min(900px,calc(100%-2rem))] border border-white/15 bg-black/80 shadow-lg shadow-black/50 backdrop-blur-lg"
              : "mt-5 w-[min(1180px,calc(100%-2rem))] border border-white/10 bg-black/60 backdrop-blur-md"
          }`}
        >
          <Logo />
          <nav className="hidden items-center gap-1 text-sm font-medium text-neutral-400 md:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-2 transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {hasSession ? (
              <Link
                href="/app"
                className="btn-glow group flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black"
              >
                Ir al Dashboard
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <a
                href="#precios"
                className="btn-glow group flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black"
              >
                Comenzar gratis
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            )}
          </div>
        </div>
      </header>
    </>
  );
}