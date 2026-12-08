const faqs = [
  {
    question: "¿Puedo migrar mi contabilidad actual sin complicaciones?",
    answer:
      "Sí. Importamos tu balance inicial, proveedores, clientes y movimientos desde Excel u otros softwares. Nuestro equipo te acompaña durante la migración para que no pierdas ni un registro.",
  },
  {
    question: "¿Finnancer cumple con la normativa de impuestos de mi país?",
    answer:
      "Finnancer se adapta a la normativa de cada mercado: cálculo de IVA, retenciones, declaraciones y formatos de facturación electrónica. Las reglas se actualizan automáticamente cuando cambia la legislación.",
  },
  {
    question: "¿Mis datos financieros están seguros?",
    answer:
      "Utilizamos cifrado de extremo a extremo, autenticación de dos factores y backups diarios en infraestructura certificada. Solo tu equipo autorizado tiene acceso, con trazabilidad de cada acción.",
  },
  {
    question: "¿Puedo integrar Finnancer con mis otras herramientas?",
    answer:
      "Sí. Contamos con API abierta e integraciones nativas con bancos, pasarelas de pago, CRM y ERPs. También puedes conectar tus herramientas a medida a través de webhooks.",
  },
  {
    question: "¿Ofrecen un plan gratis o un período de prueba?",
    answer:
      "Sí. El plan Personal es gratis para siempre y te permite administrar tus finanzas o tu negocio de forma individual. Si necesitas colaboración, automatización o contabilidad, puedes pasar a Emprendedor o Profesional cuando lo requieras.",
  },
  {
    question: "¿Qué diferencia a los planes de pago?",
    answer:
      "Emprendedor suma colaboración, programaciones automáticas, conciliación asistida avanzada y reportes con Excel. Profesional amplía la capacidad del equipo, añade conciliación automática, análisis más profundo y contabilidad formal.",
  },
];

export function FAQ() {
  return (
    <section
      id="faq"
      className="light-section scroll-mt-24 border-t border-black/5 bg-white py-24 sm:py-32"
    >
      <div className="mx-auto w-[min(1120px,calc(100%-2rem))]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full bg-black px-4 py-1.5 text-sm font-medium text-white">
            FAQ
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Preguntas frecuentes
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Todo lo que necesitas saber antes de empezar.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-3xl space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-black/10 bg-white transition-colors open:border-black/25 open:bg-neutral-50"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-left font-medium text-foreground [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-black/15 text-black transition-transform group-open:rotate-45">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M12 5v14" />
                  </svg>
                </span>
              </summary>
              <p className="px-6 pb-6 text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}