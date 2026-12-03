import type { Metadata } from "next";
import { findSection } from "../docs-data";
import { findContent } from "../docs-content";
import { DocPage } from "../_components/doc-page";

const section = findSection("glosario");

export const metadata: Metadata = { title: "Glosario · Documentación Finnancer" };

export default function GlosarioPage() {
  return <DocPage title={section!.title} description={section!.description} content={findContent("glosario")} />;
}
