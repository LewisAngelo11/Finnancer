/** Contenido real de cada sección, tomado de FINNANCER_CONTEXT.md.
    Si una sección no está aquí, se muestra como "Próximamente". */

export type DocBlock = {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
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
        "Con tus respuestas te recomendamos Emprendedor o Profesional. Es una ayuda, no una obligación: puedes elegir otro plan o probar Profesional durante 14 días gratis.",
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
        "Los planes anuncian límites de invitados (hasta 5 en Emprendedor y hasta 15 en Profesional). La invitación de colaboradores se habilita de forma progresiva.",
      ],
    },
  ],

  planes: [
    {
      heading: "Dos planes para empezar",
      paragraphs: [
        "Finnancer se ofrece en dos planes: Emprendedor y Profesional. La diferencia está en la automatización, los límites y el soporte.",
      ],
    },
    {
      heading: "¿Cuál me conviene?",
      list: [
        "Emprendedor: para organizar tus finanzas personales o empezar con tu negocio.",
        "Profesional: para negocios que necesitan más herramientas y automatización.",
      ],
    },
    {
      paragraphs: [
        "La recomendación del onboarding es solo una ayuda: puedes cambiar de plan cuando quieras, o probar Profesional 14 días gratis.",
      ],
    },
  ],

  "planes/emprendedor": [
    {
      heading: "Qué incluye",
      list: [
        "$0 al mes.",
        "Hasta 20 facturas mensuales.",
        "Conciliación manual y asistida (no automática).",
        "2 espacios financieros.",
        "Hasta 5 invitados en total.",
        "Soporte por email.",
      ],
    },
  ],

  "planes/profesional": [
    {
      heading: "Qué incluye",
      list: [
        "$699 al mes, con prueba de 14 días.",
        "Facturas ilimitadas.",
        "Conciliación manual, asistida y automática.",
        "Automatizaciones avanzadas.",
        "Hasta 5 espacios financieros.",
        "Hasta 15 invitados en total.",
        "Soporte prioritario.",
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
        "Emprendedor: conciliación manual y asistida.",
        "Profesional: suma la conciliación automática.",
      ],
    },
  ],

  "modulos/contabilidad": [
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
      heading: "¿Qué pasa si elijo un plan distinto al recomendado?",
      paragraphs: [
        "Nada: la recomendación del onboarding es una ayuda. Puedes elegir otro plan o probar Profesional durante 14 días gratis.",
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
