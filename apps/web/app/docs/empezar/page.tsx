import type { Metadata } from "next";
import { findSection } from "../docs-data";
import { findContent } from "../docs-content";
import { DocPage } from "../_components/doc-page";

const section = findSection("empezar");

export const metadata: Metadata = { title: "Primeros pasos · Documentación Finnancer" };

export default function EmpezarPage() {
  return <DocPage title={section!.title} description={section!.description} content={findContent("empezar")} />;
}
