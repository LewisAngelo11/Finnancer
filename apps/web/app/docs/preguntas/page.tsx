import type { Metadata } from "next";
import { findSection } from "../docs-data";
import { findContent } from "../docs-content";
import { DocPage } from "../_components/doc-page";

const section = findSection("preguntas");

export const metadata: Metadata = { title: "Preguntas frecuentes · Documentación Finnancer" };

export default function PreguntasPage() {
  return <DocPage title={section!.title} description={section!.description} content={findContent("preguntas")} />;
}
