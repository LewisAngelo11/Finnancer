export type DocSection = {
  slug: string;
  title: string;
  description: string;
};

export type DocGroup = {
  title: string;
  sections: DocSection[];
};

/** Secciones de la documentación. Agrega aquí un módulo nuevo y su página
    se genera sola (rutas dinámicas en `planes/[slug]` y `modulos/[slug]`). */
export const docGroups: DocGroup[] = [
  {
    title: "Empezar",
    sections: [
      {
        slug: "empezar",
        title: "Primeros pasos",
        description:
          "Crea tu cuenta, elige qué organizar y registra tu información inicial.",
      },
      {
        slug: "empezar/espacios-financieros",
        title: "Espacios Financieros",
        description:
          "Organiza tu dinero por espacios: el personal, el de tu negocio o ambos, sin mezclarlos.",
      },
      {
        slug: "empezar/usuarios",
        title: "Usuarios y colaboradores",
        description:
          "Invita a tu equipo, asigna roles y controla quién accede a qué.",
      },
    ],
  },
  {
    title: "Planes",
    sections: [
      {
        slug: "planes",
        title: "Resumen de planes",
        description:
          "Tres planes Freemium: Personal, Emprendedor y Profesional. Elige según colaboración, automatización y profundidad de análisis.",
      },
      {
        slug: "planes/personal",
        title: "Personal",
        description:
          "Gratis. Gestión financiera individual completa para tus finanzas o tu negocio.",
      },
      {
        slug: "planes/emprendedor",
        title: "Emprendedor",
        description:
          "Para freelancers y pequeños negocios que necesitan colaborar y automatizar.",
      },
      {
        slug: "planes/profesional",
        title: "Profesional",
        description:
          "Para empresas en crecimiento que necesitan control, automatización avanzada y contabilidad.",
      },
    ],
  },
  {
    title: "Módulos",
    sections: [
      {
        slug: "modulos/panel",
        title: "Panel",
        description:
          "Tu resumen financiero: ingresos, gastos y flujo de caja de un vistazo.",
      },
      {
        slug: "modulos/transacciones",
        title: "Ingresos y gastos",
        description:
          "Registra tus ingresos y gastos y consulta tus movimientos.",
      },
      {
        slug: "modulos/facturacion",
        title: "Facturación",
        description:
          "Organiza las facturas de tu negocio y consulta tus documentos de facturación.",
      },
      {
        slug: "modulos/cuentas",
        title: "Cuentas financieras",
        description: "Organiza tus cuentas bancarias, efectivo y otras cuentas.",
      },
      {
        slug: "modulos/contactos",
        title: "Contactos",
        description: "Tus clientes y proveedores en un solo lugar.",
      },
      {
        slug: "modulos/conciliacion",
        title: "Conciliación bancaria",
        description: "Compara tus movimientos bancarios con tus registros.",
      },
      {
        slug: "modulos/contabilidad",
        title: "Contabilidad",
        description: "Asientos contables, libros y plan de cuentas con más detalle.",
      },
      {
        slug: "modulos/reportes",
        title: "Reportes e impuestos",
        description:
          "Reportes e información fiscal para dar seguimiento a tus impuestos.",
      },
    ],
  },
  {
    title: "Ayuda",
    sections: [
      {
        slug: "preguntas",
        title: "Preguntas frecuentes",
        description: "Respuestas a las dudas más comunes.",
      },
      {
        slug: "glosario",
        title: "Glosario",
        description: "Términos contables y fiscales en lenguaje simple.",
      },
    ],
  },
];

export const allSections = docGroups.flatMap((group) => group.sections);

export function findSection(slug: string) {
  return allSections.find((section) => section.slug === slug);
}
