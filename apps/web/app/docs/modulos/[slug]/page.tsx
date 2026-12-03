import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { docGroups, findSection } from "../../docs-data";
import { findContent } from "../../docs-content";
import { DocPage } from "../../_components/doc-page";

const modules = docGroups
  .find((group) => group.title === "Módulos")!
  .sections;

export function generateStaticParams() {
  return modules.map((section) => ({
    slug: section.slug.replace("modulos/", ""),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const section = findSection(`modulos/${slug}`);
  return { title: section ? `${section.title} · Documentación Finnancer` : "Finnancer" };
}

export default async function ModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const section = findSection(`modulos/${slug}`);
  if (!section) notFound();
  return <DocPage title={section.title} description={section.description} content={findContent(section.slug)} />;
}
