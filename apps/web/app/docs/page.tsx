import type { Metadata } from "next";
import Link from "next/link";
import { docGroups } from "./docs-data";

export const metadata: Metadata = {
  title: "Documentación · Finnancer",
  description: "Qué incluye cada plan y para qué sirve cada módulo de Finnancer.",
};

export default function DocsHomePage() {
  return (
    <div>
      <p className="font-mono text-xs text-neutral-500">Documentación</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.03em]">
        Qué ofrece Finnancer, a detalle
      </h1>
      <p className="mt-5 max-w-xl text-neutral-400">
        Qué incluye cada plan y para qué sirve cada módulo, explicado a detalle.
      </p>

      <div className="mt-8 max-w-2xl space-y-3 leading-relaxed text-neutral-300">
        <p>
          Finnancer es una herramienta de gestión financiera y contable para
          personas y organizaciones: tus finanzas personales, las de tu negocio
          o ambas.
        </p>
        <p>
          Su principio es ayudarte a entender y administrar tus finanzas con
          claridad, sin exigirte ser contador: la contabilidad está disponible
          cuando la necesitas, sin complicar todo lo demás.
        </p>
      </div>

      <div className="mt-12 space-y-10">
        {docGroups.map((group) => (
          <section key={group.title}>
            <h2 className="font-mono text-xs text-neutral-500 uppercase">
              {group.title}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {group.sections.map((section) => (
                <Link
                  key={section.slug}
                  href={`/docs/${section.slug}`}
                  className="rounded-2xl border border-white/10 p-5 transition-colors hover:border-white/30"
                >
                  <p className="font-semibold">{section.title}</p>
                  <p className="mt-2 text-sm text-neutral-400">
                    {section.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
