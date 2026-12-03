import type { Metadata } from "next";
import Link from "next/link";
import { docGroups } from "../docs-data";

export const metadata: Metadata = { title: "Módulos · Documentación Finnancer" };

export default function ModulosPage() {
  const modules = docGroups.find((group) => group.title === "Módulos")!.sections;

  return (
    <div>
      <p className="font-mono text-xs text-neutral-500">Próximamente</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.03em]">Módulos</h1>
      <p className="mt-5 text-neutral-400">
        Para qué sirve cada módulo de Finnancer, explicado a detalle.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {modules.map((section) => (
          <Link
            key={section.slug}
            href={`/docs/${section.slug}`}
            className="rounded-2xl border border-white/10 p-5 transition-colors hover:border-white/30"
          >
            <p className="font-semibold">{section.title}</p>
            <p className="mt-2 text-sm text-neutral-400">{section.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
