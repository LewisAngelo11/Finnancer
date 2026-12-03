import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { docGroups, findSection } from "../../docs-data";
import { findContent } from "../../docs-content";
import { DocPage } from "../../_components/doc-page";

const subSections = docGroups
  .find((group) => group.title === "Empezar")!
  .sections.filter((section) => section.slug.includes("/"));

export function generateStaticParams() {
  return subSections.map((section) => ({
    slug: section.slug.replace("empezar/", ""),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const section = findSection(`empezar/${slug}`);
  return { title: section ? `${section.title} · Documentación Finnancer` : "Finnancer" };
}

export default async function EmpezarSubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const section = findSection(`empezar/${slug}`);
  if (!section) notFound();
  return <DocPage title={section.title} description={section.description} content={findContent(section.slug)} />;
}
