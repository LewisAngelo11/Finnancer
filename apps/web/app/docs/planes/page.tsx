import type { Metadata } from "next";
import { findSection } from "../docs-data";
import { findContent } from "../docs-content";
import { DocPage } from "../_components/doc-page";

const section = findSection("planes");

export const metadata: Metadata = { title: "Planes · Documentación Finnancer" };

export default function PlanesPage() {
  return <DocPage title={section!.title} description={section!.description} content={findContent("planes")} />;
}
