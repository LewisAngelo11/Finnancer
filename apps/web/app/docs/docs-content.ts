/** Contenido real de cada sección, tomado de FINNANCER_CONTEXT.md.
    Si una sección no está aquí, se muestra como "Próximamente". */

import type { PlanCompareData } from "./_components/plan-compare-table";

export type DocBlock = {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  compare?: PlanCompareData;
};

export type DocContent = DocBlock[];

const content: Record<string, DocContent> = {
  empezar: [
    {
      heading: "Crea tu cuenta",
      paragraphs: [
        "El registro se hace antes del onboarding. Después de crear tu cuenta, el onboarding tiene 4 etapas:",
      ],
      list: [
        "Sobre ti.",
        "Sobre tu negocio o tus finanzas.",
        "Recomendación de plan.",
        "Creación de tu primer espacio financiero.",
      ],
    },
    {
      heading: "¿Qué quieres organizar?",
      paragraphs: [
        "La primera pregunta define cómo se adapta tu experiencia:",
      ],
      list: [
        "Mis finanzas personales: organiza tu dinero personal.",
        "Las finanzas de mi negocio: contabilidad y facturación.",
        "Ambas: lo personal y lo de tu empresa.",
      ],
    },
    {
      heading: "Preguntas según tu respuesta",
      list: [
        "Si son finanzas personales: cuál es tu mayor reto (entender a dónde va tu dinero, ahorrar de forma constante, planear tu futuro u otro).",
        "Si tienes un negocio: qué tipo de negocio tienes (independiente, pequeño negocio, empresa u otro).",
        "Si tu negocio no es independiente: cuántas personas administran las finanzas (solo tú, 2–5, 6–10 o más de 10).",
      ],
    },
    {
      heading: "Recomendación de plan",
      paragraphs: [
        "Con tus respuestas te orientamos hacia Personal, Emprendedor o Profesional. Es una ayuda, no una obligación: puedes elegir otro plan cuando quieras y crecer a medida que lo necesites.",
      ],
    },
    {
      heading: "Tu primer espacio financiero",
      paragraphs: [
        "Al finalizar, nombras tu primer espacio financiero. El nombre y el tipo (personal o de negocio) quedan guardados, y los demás espacios los puedes agregar desde la app. Si elegiste “Ambas”, eliges si comienzas con un espacio personal o de negocio.",
      ],
    },
  ],

  "empezar/espacios-financieros": [
    {
      heading: "¿Qué es un espacio financiero?",
      paragraphs: [
        "Un espacio representa las finanzas personales o las de un negocio. Por ejemplo, “Mis Finanzas Personales” o “Luis Companies”. No es una cuenta bancaria: es el ámbito donde viven tus cuentas, movimientos, contactos y demás información de ese ámbito.",
      ],
    },
    {
      heading: "Varios espacios desde una cuenta",
      paragraphs: [
        "Puedes gestionar varios espacios desde tu misma cuenta, y cada uno mantiene separada su información financiera. Los espacios pueden ser personales o de negocio.",
      ],
    },
    {
      heading: "Roles dentro de un espacio",
      list: [
        "Propietario: quien creó el espacio, con control total.",
        "Administrador: puede editar la configuración y los registros del espacio.",
        "Miembro: colabora con la información financiera.",
        "Lector: solo consulta.",
      ],
    },
  ],

  "empezar/usuarios": [
    {
      heading: "Colaboradores por espacio",
      paragraphs: [
        "Las personas que trabaja en un espacio entran con un rol: propietario, administrador, miembro o lector. El rol define qué pueden ver y editar dentro de ese espacio.",
      ],
    },
    {
      heading: "Quién puede editar",
      paragraphs: [
        "La creación y edición de cuentas y contactos está reservada a los roles de propietario y administrador.",
      ],
    },
    {
      heading: "Invitaciones y límites",
      paragraphs: [
        "Personal no incluye colaboradores. Emprendedor permite equipos pequeños y Profesional equipos más amplios. La invitación de colaboradores se habilita de forma progresiva conforme avanza el producto.",
      ],
    },
  ],

  planes: [
    {
      heading: "Modelo Freemium",
      paragraphs: [
        "Finnancer ofrece tres planes: Personal, Emprendedor y Profesional. Las funciones esenciales de gestión financiera están en los tres; lo que cambia es la capacidad operativa, la colaboración, la automatización y la profundidad del análisis.",
        "El tipo de espacio (personal o empresarial) es independiente del plan que contrates: puedes administrar finanzas personales o de negocio en cualquiera de ellos.",
      ],
    },
    {
      heading: "¿Cuál me conviene?",
      list: [
        "Personal ($0 MXN/mes): si administras tus finanzas o tu negocio de forma individual, sin equipo.",
        "Emprendedor ($199 MXN/mes): si eres freelancer, emprendedor o pyme y necesitas colaborar, automatizar y profundizar reportes.",
        "Profesional ($499 MXN/mes): si tu empresa necesita más capacidad, conciliación automática, análisis avanzado y contabilidad formal.",
      ],
    },
    {
      heading: "Compara los planes",
      paragraphs: [
        "Mira de un vistazo qué incluye cada plan. Las funciones esenciales de gestión están en los tres; la diferencia está en colaboración, automatización y profundidad.",
      ],
      compare: {
        plans: [
          {
            name: "Personal",
            price: "$0 MXN/mes",
            href: "/docs/planes/personal",
          },
          {
            name: "Emprendedor",
            price: "$199 MXN/mes",
            href: "/docs/planes/emprendedor",
          },
          {
            name: "Profesional",
            price: "$499 MXN/mes",
            href: "/docs/planes/profesional",
          },
        ],
        groups: [
          {
            title: "Capacidad",
            rows: [
              {
                feature: "Espacios financieros",
                values: ["1", "Varios", "Mayor capacidad"],
              },
              {
                feature: "Colaboradores",
                values: ["Sin invitados", "Equipo pequeño", "Equipo amplio"],
              },
              {
                feature: "Finanzas personales",
                values: [true, true, true],
              },
              {
                feature: "Finanzas empresariales",
                values: [true, true, true],
              },
            ],
          },
          {
            title: "Gestión diaria",
            rows: [
              {
                feature: "Cuentas, contactos y categorías",
                values: [true, true, true],
              },
              {
                feature: "Transacciones manuales",
                values: [true, true, true],
              },
              {
                feature: "Transacciones frecuentes",
                values: [true, true, true],
              },
              {
                feature: "Programaciones asistidas",
                values: [true, true, true],
              },
              {
                feature: "Programaciones automáticas",
                values: [false, true, true],
              },
              {
                feature: "Compromisos financieros",
                values: [true, true, true],
              },
              {
                feature: "Administración de facturas",
                values: [true, true, true],
              },
            ],
          },
          {
            title: "Conciliación bancaria",
            rows: [
              {
                feature: "Nivel de conciliación",
                values: ["Básica", "Asistida avanzada", "Automática"],
              },
              {
                feature: "Importación de estados de cuenta",
                values: [true, true, true],
              },
              {
                feature: "Coincidencias exactas",
                values: [true, true, true],
              },
              {
                feature: "Coincidencias aproximadas",
                values: [false, true, true],
              },
              {
                feature: "Conciliación masiva",
                values: [false, true, true],
              },
              {
                feature: "Reglas personalizadas",
                values: [false, "Básicas", "Avanzadas"],
              },
            ],
          },
          {
            title: "Análisis y reportes",
            rows: [
              {
                feature: "Dashboard personalizable",
                values: ["Básico", "Intermedio", "Avanzado"],
              },
              {
                feature: "Reportes financieros",
                values: ["Básicos", "Intermedios", "Avanzados"],
              },
              {
                feature: "Exportación en PDF",
                values: [true, true, true],
              },
              {
                feature: "Exportación en Excel",
                values: [false, true, true],
              },
            ],
          },
          {
            title: "Contabilidad",
            rows: [
              {
                feature: "Contabilidad formal",
                values: [false, false, true],
              },
              {
                feature: "Asientos contables",
                values: [false, false, true],
              },
              {
                feature: "Libro diario y libro mayor",
                values: [false, false, true],
              },
              {
                feature: "Plan de cuentas",
                values: [false, false, true],
              },
              {
                feature: "Balanza de comprobación",
                values: [false, false, true],
              },
            ],
          },
        ],
      },
    },
    {
      heading: "Cómo pensamos los planes",
      list: [
        "Monetizamos la automatización y la profundidad, sin quitarte la capacidad de planear y registrar tus finanzas.",
        "Puedes empezar gratis y subir de plan cuando crezcan tus necesidades.",
        "Tus datos financieros permanecen disponibles; las restricciones comerciales no afectan la integridad de tu información.",
      ],
    },
    {
      paragraphs: [
        "La recomendación del onboarding es solo una orientación: puedes cambiar de plan cuando lo necesites.",
      ],
    },
  ],

  "planes/personal": [
    {
      heading: "Para quién es",
      paragraphs: [
        "Orientado a personas que quieren administrar sus finanzas personales o las de su propio negocio de manera independiente, sin colaboradores.",
      ],
    },
    {
      heading: "Precio",
      paragraphs: [
        "Gratis: $0 MXN al mes.",
      ],
    },
    {
      heading: "Qué incluye",
      list: [
        "Un espacio financiero.",
        "Sin capacidad para invitar colaboradores.",
        "Administración de finanzas personales o empresariales.",
        "Cuentas, contactos, categorías y transacciones manuales.",
        "Transacciones frecuentes para agilizar registros habituales.",
        "Transacciones programadas asistidas: Finnancer te avisa y tú confirmas el registro.",
        "Administración de facturas y compromisos financieros (por cobrar, por pagar y similares).",
        "Conciliación bancaria básica: importación de estados de cuenta, conciliación manual y coincidencias exactas.",
        "Dashboard personalizable con nivel básico.",
        "Reportes financieros básicos, con exportación en PDF.",
      ],
    },
    {
      heading: "Qué no incluye",
      list: [
        "Programaciones automáticas de transacciones.",
        "Conciliación asistida avanzada, masiva o automática.",
        "Reglas personalizadas de conciliación.",
        "Exportación de reportes en Excel.",
        "Contabilidad formal.",
      ],
    },
  ],

  "planes/emprendedor": [
    {
      heading: "Para quién es",
      paragraphs: [
        "Orientado a freelancers, emprendedores, pequeños negocios y pymes con equipos reducidos. Su valor está en la productividad, la colaboración y la automatización de operaciones financieras.",
      ],
    },
    {
      heading: "Precio",
      paragraphs: [
        "$199 MXN al mes.",
      ],
    },
    {
      heading: "Qué incluye",
      list: [
        "Todo lo esencial de gestión financiera disponible en Personal.",
        "Múltiples espacios financieros.",
        "Invitación de un equipo pequeño de colaboradores.",
        "Transacciones programadas asistidas y automáticas (el registro en Finnancer; no ejecuta operaciones bancarias reales).",
        "Administración de facturas y compromisos financieros.",
        "Conciliación bancaria asistida avanzada: coincidencias aproximadas, confirmación y registro masivo asistido.",
        "Reglas personalizadas básicas de conciliación.",
        "Dashboard personalizable con capacidades intermedias.",
        "Reportes financieros intermedios y exportación en Excel y PDF.",
      ],
    },
    {
      heading: "Qué lo diferencia de Personal",
      list: [
        "Colaboración y varios espacios.",
        "Automatización de programaciones.",
        "Conciliación más asistida y reglas propias.",
        "Reportes más analíticos y Excel.",
      ],
    },
  ],

  "planes/profesional": [
    {
      heading: "Para quién es",
      paragraphs: [
        "Orientado a startups establecidas, empresas en crecimiento y organizaciones que necesitan más colaboración, automatización, análisis y control financiero, con gestión financiera y contable integral.",
      ],
    },
    {
      heading: "Precio",
      paragraphs: [
        "$499 MXN al mes.",
      ],
    },
    {
      heading: "Qué incluye",
      list: [
        "Todo lo incluido en Emprendedor, con mayor capacidad de espacios y colaboradores.",
        "Automatización avanzada de operaciones financieras.",
        "Administración avanzada de facturas y compromisos financieros.",
        "Conciliación bancaria automática de coincidencias seguras, reglas avanzadas, priorización y gestión de excepciones.",
        "Dashboard personalizable con capacidades avanzadas.",
        "Reportes financieros avanzados y contables, con exportación en Excel y PDF.",
        "Contabilidad formal: asientos contables, libro diario, libro mayor, plan de cuentas y balanza de comprobación.",
      ],
    },
    {
      heading: "Qué lo diferencia de Emprendedor",
      list: [
        "Mayor escala de espacios y equipo.",
        "Conciliación automática y reglas avanzadas.",
        "Reportes y dashboard de mayor profundidad.",
        "Módulo de contabilidad formal.",
      ],
    },
  ],

  "modulos/panel": [
    {
      paragraphs: [
        "El Panel es el resumen de tu situación financiera: ingresos, gastos, utilidad y por cobrar de un vistazo.",
      ],
    },
    {
      heading: "Resumen, no herramienta",
      paragraphs: [
        "Su función es resumir y ayudarte a entender el estado financiero. Las acciones se realizan en cada módulo.",
      ],
    },
  ],

  "modulos/transacciones": [
    {
      heading: "Tres tipos de movimiento",
      list: [
        "Ingresos: dinero que entra al espacio. Al estar cobrado, aumenta el saldo de una cuenta.",
        "Gastos: dinero que sale del espacio. Al estar pagado, disminuye el saldo de una cuenta.",
        "Transferencias: mueve fondos entre dos de tus cuentas. No es ingreso ni gasto, solo redistribuye saldo, y no usa categorías.",
      ],
    },
    {
      heading: "Estados",
      list: [
        "Ingresos: Cobrado o Pendiente. La cuenta destino solo aplica cuando está Cobrado.",
        "Gastos: Pagado o Pendiente. La cuenta origen solo aplica cuando está Pagado.",
        "Transferencias: Completada o Pendiente.",
      ],
    },
    {
      heading: "Campos habituales",
      list: [
        "Concepto, monto, fecha y forma de pago (efectivo, transferencia bancaria, tarjeta de crédito, tarjeta de débito u otro).",
        "Categoría y notas opcionales.",
      ],
    },
    {
      heading: "Categorías",
      paragraphs: [
        "Se crean por tipo (ingreso o gasto), y ese tipo no se puede cambiar después. Existen categorías globales de Finnancer y categorías propias de tu espacio, que puedes crear y editar.",
      ],
    },
  ],

  "modulos/facturacion": [
    {
      heading: "Facturación no es lo mismo que Ingresos",
      paragraphs: [
        "La facturación es el proceso y los documentos de facturación. Un ingreso es el movimiento de dinero. Una factura puede representar un ingreso, pero son conceptos distintos y se manejan por separado.",
      ],
    },
  ],

  "modulos/cuentas": [
    {
      heading: "Qué cuentas puedes registrar",
      list: [
        "Cuenta bancaria, con institución y últimos 4 dígitos.",
        "Efectivo.",
        "Otras cuentas financieras.",
      ],
    },
    {
      heading: "Reglas",
      list: [
        "Moneda: pesos mexicanos (MXN).",
        "El nombre es único entre las cuentas activas de tu espacio.",
        "Las cuentas se archivan, no se borran.",
        "Solo propietario y administrador pueden escribir.",
      ],
    },
  ],

  "modulos/contactos": [
    {
      heading: "Clientes, proveedores o ambos",
      paragraphs: [
        "Cada contacto puede ser cliente, proveedor o ambos. Se separan con filtros dentro del módulo.",
      ],
    },
    {
      heading: "RFC",
      paragraphs: [
        "El RFC es opcional, pero único entre tus contactos activos: 12 caracteres para personas morales y 13 para físicas.",
      ],
    },
    {
      heading: "Reglas",
      list: [
        "Nombre, correo, teléfono y estado (activo o inactivo).",
        "Solo propietario y administrador pueden escribir.",
      ],
    },
  ],

  "modulos/conciliacion": [
    {
      heading: "Qué concilia",
      paragraphs: [
        "Compara tus movimientos bancarios con los registros de Finnancer para detectar diferencias entre lo que dice tu banco y lo que tienes registrado.",
      ],
    },
    {
      heading: "Modalidades según tu plan",
      list: [
        "Personal: conciliación básica (importación, manual y coincidencias exactas).",
        "Emprendedor: conciliación asistida avanzada (aproximadas, masiva y reglas básicas).",
        "Profesional: suma conciliación automática y reglas avanzadas.",
      ],
    },
  ],

  "modulos/contabilidad": [
    {
      heading: "Disponibilidad",
      paragraphs: [
        "La contabilidad formal está disponible en el plan Profesional. Personal y Emprendedor conservan la gestión financiera sin este módulo.",
      ],
    },
    {
      heading: "Subsecciones",
      list: [
        "Asientos contables.",
        "Libro diario.",
        "Libro mayor.",
        "Plan de cuentas.",
        "Balanza de comprobación.",
      ],
    },
    {
      paragraphs: [
        "Esta sección usa terminología contable especializada, porque quien entra aquí accede deliberadamente a herramientas contables. No es lo mismo que las Cuentas financieras: el plan de cuentas es la estructura contable.",
      ],
    },
  ],

  "modulos/reportes": [
    {
      heading: "Información para analizar",
      paragraphs: [
        "Reportes concentra la información financiera y contable con fines de análisis: reportes de ingresos y gastos, reportes contables y reportes financieros.",
      ],
    },
    {
      heading: "Según tu plan",
      list: [
        "Personal: reportes básicos y descriptivos, con exportación en PDF.",
        "Emprendedor: reportes intermedios y analíticos, con Excel y PDF.",
        "Profesional: reportes avanzados y contables, con Excel y PDF.",
      ],
    },
  ],

  preguntas: [
    {
      heading: "¿Cuál es la diferencia entre un espacio financiero y una cuenta?",
      paragraphs: [
        "El espacio organiza tu información (personal o de negocio). La cuenta es un lugar concreto donde vive tu dinero (banco, efectivo u otra cuenta financiera). Un espacio puede tener varias cuentas.",
      ],
    },
    {
      heading: "¿Una factura es un ingreso?",
      paragraphs: [
        "No necesariamente. La factura es el documento; el ingreso es el movimiento de dinero. Pueden estar relacionados, pero se manejan por separado.",
      ],
    },
    {
      heading: "¿Qué es una transferencia?",
      paragraphs: [
        "Un movimiento entre dos cuentas propias del mismo espacio. No cuenta como ingreso ni como gasto.",
      ],
    },
    {
      heading: "¿Cuántos planes hay y cuál me conviene?",
      paragraphs: [
        "Hay tres: Personal (gratis, uso individual), Emprendedor (colaboración y automatización para equipos pequeños) y Profesional (mayor capacidad, conciliación automática y contabilidad formal). El tipo de espacio personal o empresarial no depende del plan.",
      ],
    },
    {
      heading: "¿Qué pasa si elijo un plan distinto al recomendado?",
      paragraphs: [
        "Nada: la recomendación del onboarding es una ayuda. Puedes empezar en Personal o cambiar a Emprendedor o Profesional cuando lo necesites.",
      ],
    },
    {
      heading: "¿Puedo llevar lo personal y mi negocio en la misma cuenta?",
      paragraphs: [
        "Sí. Elige “Ambas” al registrarte y organiza cada cosa en su propio espacio, sin mezclar la información.",
      ],
    },
  ],

  glosario: [
    {
      heading: "Espacio financiero",
      paragraphs: [
        "El ámbito personal o de negocio donde se organiza tu información financiera. No es una cuenta bancaria.",
      ],
    },
    {
      heading: "Cuenta financiera",
      paragraphs: [
        "Una cuenta donde existe o se mueve dinero: banco, efectivo u otra cuenta financiera.",
      ],
    },
    {
      heading: "Plan de cuentas",
      paragraphs: [
        "La estructura de cuentas contables. No confundir con tus cuentas financieras.",
      ],
    },
    {
      heading: "Conciliación",
      paragraphs: [
        "Comparación de tus movimientos bancarios con tus registros en Finnancer.",
      ],
    },
    {
      heading: "Categoría",
      paragraphs: [
        "Etiqueta de ingreso o gasto. Su tipo no se puede cambiar una vez creada.",
      ],
    },
    {
      heading: "RFC",
      paragraphs: [
        "Registro Federal de Contribuyentes. Es opcional en los contactos y único por espacio.",
      ],
    },
    {
      heading: "Saldo de apertura",
      paragraphs: [
        "Saldo inicial de una cuenta al registrarla, con su fecha.",
      ],
    },
  ],
};

export function findContent(slug: string): DocContent | undefined {
  return content[slug];
}
