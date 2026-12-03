import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { docGroups, findSection } from "../../docs-data";
import { findContent } from "../../docs-content";
import { DocPage } from "../../_components/doc-page";

const plans = docGroups
  .find((group) => group.title === "Planes")!
  .sections.filter((section) => section.slug.startsWith("planes/"));

export function generateStaticParams() {
  return plans.map((section) => ({
    slug: section.slug.replace("planes/", ""),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const section = findSection(`planes/${slug}`);
  return { title: section ? `${section.title} · Documentación Finnancer` : "Finnancer" };
}

export default async function PlanPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const section = findSection(`planes/${slug}`);
  if (!section) notFound();
  return <DocPage title={section.title} description={section.description} content={findContent(section.slug)} />;
}
