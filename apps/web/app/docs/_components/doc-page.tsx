import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { DocBlock } from "../docs-content";
import { PlanCompareTable } from "./plan-compare-table";

/** Página de sección: con contenido real o como "Próximamente". */
export function DocPage({
  title,
  description,
  content,
}: {
  title: string;
  description: string;
  content?: DocBlock[];
}) {
  return (
    <div>
      <p className="font-mono text-xs text-neutral-500">
        {content ? "Documentación" : "Próximamente"}
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.03em]">
        {title}
      </h1>
      <p className="mt-5 text-neutral-400">{description}</p>

      {content && (
        <div className="mt-6">
          {content.map((block, index) => (
            <section key={index} className="mt-8">
              {block.heading && (
                <h2 className="text-lg font-semibold">{block.heading}</h2>
              )}
              {block.paragraphs?.map((paragraph, i) => (
                <p key={i} className="mt-3 leading-relaxed text-neutral-300">
                  {paragraph}
                </p>
              ))}
              {block.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-neutral-300">
                  {block.list.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
              {block.compare ? <PlanCompareTable data={block.compare} /> : null}
            </section>
          ))}
        </div>
      )}

      <Link
        href="/docs"
        className="group mt-10 inline-flex w-fit items-center gap-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        Volver a Documentación
      </Link>
    </div>
  );
}
