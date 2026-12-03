"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { docGroups } from "../docs-data";

function linkClass(active: boolean) {
  return `block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/5 hover:text-white ${
    active ? "bg-white/10 text-white" : "text-neutral-400"
  }`;
}

function HorizontalNav({ pathname }: { pathname: string }) {
  return (
    <nav className="flex gap-2 overflow-x-auto pb-1 md:hidden" aria-label="Documentación">
      <Link
        href="/docs"
        className={`shrink-0 rounded-full px-3 py-1.5 text-sm transition-colors ${
          pathname === "/docs"
            ? "bg-white text-black"
            : "border border-white/15 text-neutral-400 hover:text-white"
        }`}
      >
        Inicio
      </Link>
      {docGroups.flatMap((group) =>
        group.sections.map((section) => {
          const href = `/docs/${section.slug}`;
          const active = pathname === href;
          return (
            <Link
              key={section.slug}
              href={href}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm transition-colors ${
                active
                  ? "bg-white text-black"
                  : "border border-white/15 text-neutral-400 hover:text-white"
              }`}
            >
              {section.title}
            </Link>
          );
        }),
      )}
    </nav>
  );
}

/** Navegación lateral (desktop) y fila horizontal (móvil) de la documentación. */
export function DocsNav() {
  const pathname = usePathname();

  return (
    <>
      <nav className="hidden w-60 shrink-0 md:block" aria-label="Documentación">
        <Link
          href="/docs"
          className={`mb-1 block rounded-lg px-3 py-2 text-sm font-semibold transition-colors hover:bg-white/5 hover:text-white ${
            pathname === "/docs" ? "bg-white/10 text-white" : "text-white"
          }`}
        >
          Inicio
        </Link>
        {docGroups.map((group) => (
          <div key={group.title} className="mt-6">
            <p className="px-3 pb-1 font-mono text-xs text-neutral-500 uppercase">
              {group.title}
            </p>
            <ul>
              {group.sections.map((section) => {
                const href = `/docs/${section.slug}`;
                return (
                  <li key={section.slug}>
                    <Link href={href} className={linkClass(pathname === href)}>
                      {section.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <HorizontalNav pathname={pathname} />
    </>
  );
}
