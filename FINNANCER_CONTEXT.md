# Finnancer — Contexto del producto

> Este archivo proporciona contexto de producto, negocio, UX y arquitectura conceptual para agentes de IA que trabajen en el proyecto Finnancer.
>
> Última actualización: 13 de septiembre de 2026. Distinguir siempre entre contenido comercial, decisiones de producto y funcionalidades implementadas.
>
> **IMPORTANTE:** Antes de modificar, crear o eliminar funcionalidades, leer este archivo. No asumir que Finnancer funciona como un ERP tradicional, un software exclusivo para contadores o una aplicación genérica de finanzas.

---

# 1. ¿Qué es Finnancer?

**Finnancer es una herramienta de gestión financiera y contable para personas y organizaciones.**

Finnancer ayuda a una persona u organización a gestionar sus finanzas y contabilidad.

No está diseñado principalmente para que un contador gestione su cartera de clientes.

El usuario principal de Finnancer es la **persona o entidad que quiere administrar sus propias finanzas**, ya sean:

* Finanzas personales.
* Finanzas de un negocio.
* Ambas.

Finnancer busca combinar:

* Gestión financiera.
* Gestión contable.
* Facturación.
* Control de ingresos y gastos.
* Gestión de cuentas.
* Información fiscal.
* Reportes.
* Automatización y asistencia mediante IA.

---

# 2. Principio fundamental del producto

Finnancer debe sentirse como una herramienta que **ayuda al usuario a entender y administrar sus finanzas**, no como un sistema diseñado exclusivamente para especialistas contables.

Por lo tanto:

* Priorizar claridad sobre terminología excesivamente técnica.
* No asumir que todos los usuarios son contadores.
* La contabilidad debe estar disponible y ser potente, pero no debe hacer que toda la aplicación se sienta innecesariamente compleja.
* Las funcionalidades avanzadas deben organizarse de manera progresiva.
* No agregar complejidad solamente porque "así funcionan otros ERPs".

---

# 3. Tipos de usuario

Durante el onboarding, Finnancer intenta entender qué tipo de usuario tiene enfrente.

La primera pregunta es:

**¿Qué quieres organizar con Finnancer?**

Opciones:

* Mis finanzas personales.
* Las finanzas de mi negocio.
* Ambas.

Actualmente estas opciones existen en el componente de onboarding como los scopes:

* `personal`
* `negocio`
* `ambas`

El componente actual también adapta las preguntas posteriores dependiendo del scope seleccionado.

No eliminar ni cambiar esta lógica sin una razón explícita de producto.

---

# 4. Onboarding

El onboarding está diseñado para tener **4 etapas de contenido**, después del registro:

1. Sobre ti.
2. Sobre tu negocio/finanzas.
3. Casi listo / recomendación de plan.
4. Creación del primer espacio financiero.

El registro ocurre antes del componente y no forma parte del indicador visual del onboarding.

Después de elegir un plan, la UI solicita el nombre del primer espacio financiero y
muestra el límite del plan seleccionado: 2 espacios para Emprendedor y 5 para
Profesional. El onboarding crea conceptualmente un solo espacio; los restantes se
podrán agregar desde la app. Si el usuario eligió “Ambas”, el último paso también le
pregunta si quiere comenzar con un espacio personal o de negocio. Para los otros
alcances, el tipo se deduce automáticamente. Por ahora este paso es únicamente
visual: el nombre y el tipo no se persisten ni crean una organización o membresía
en la base de datos.

El onboarding actual utiliza estas preguntas:

## Pregunta principal

**¿Qué quieres organizar con Finnancer?**

Opciones:

* Mis finanzas personales

  * Organiza tu dinero personal.
* Las finanzas de mi negocio

  * Contabilidad y facturación.
* Ambas

  * Lo personal y lo de tu empresa.

---

## Si el usuario maneja finanzas personales

Se pregunta:

**¿Cuál es tu mayor reto financiero?**

Opciones:

* Entender a dónde se va mi dinero.
* Ahorrar de manera constante.
* Planear mi futuro.
* Otro.

Estas opciones representan necesidades de personalización, no necesariamente categorías contables.

---

## Si el usuario tiene un negocio

Se pregunta:

**¿Qué tipo de negocio tienes?**

Opciones:

* Soy independiente.
* Tengo un pequeño negocio.
* Tengo una empresa.
* Otro.

---

## Si el usuario tiene un negocio y no es independiente

Se pregunta:

**¿Cuántas personas administran las finanzas/contabilidad?**

Opciones:

* Solo yo.
* 2-5.
* 6-10.
* +10.

La pregunta de tamaño del equipo aparece dinámicamente dependiendo de las respuestas anteriores.

No convertir el onboarding en un formulario enorme.

El objetivo es obtener suficiente contexto para adaptar la experiencia y recomendar un plan, no recopilar toda la información empresarial desde el primer momento.

## Persistencia y personalización: trabajo por etapas

Las respuestas también servirán para proponer una configuración inicial del Panel.
La intención es permitir cambiar los KPI visibles desde Ajustes y explicar al usuario
que la selección inicial se basa en lo que respondió al comenzar. No eliminar los
indicadores existentes ni inventar métricas de ahorro o proyecciones.

La configuración inicial de KPI todavía está pendiente. Las respuestas del
onboarding se validan en `/api/onboarding` y se envían a Supabase al finalizar.

Se preparó la migración `supabase/migrations/20260912000100_create_user_onboarding.sql`:

* Relaciona un registro por usuario con `auth.users.id`.
* Guarda respuestas, plan recomendado, plan elegido, versión del cuestionario y fechas.
* Solo admite cuestionarios completos y valida las preguntas condicionales.
* Incluye políticas RLS para que cada usuario acceda únicamente a su registro.
* No activa suscripciones ni concede permisos por el plan elegido.

El usuario confirmó que las migraciones de onboarding y espacios financieros ya
fueron aplicadas en Supabase. La migración posterior
`20260929000100_complete_onboarding_with_financial_space.sql` debe aplicarse para
habilitar la finalización atómica desde la interfaz. La configuración de KPI y las
redirecciones para cuentas que ya completaron el onboarding se abordarán después.

---

# 5. Recomendación de planes

El onboarding utiliza la información recopilada para recomendar un plan.

La lógica actual contempla:

* Scope.
* Tipo de negocio.
* Tamaño del equipo.

Existe una recomendación entre los planes:

* **Emprendedor**
* **Profesional**

La recomendación debe considerarse una ayuda para el usuario, no una restricción.

El usuario puede elegir un plan diferente al recomendado.

Actualmente existe la posibilidad de:

* Continuar con Emprendedor.
* Probar Profesional durante 14 días gratis.

No eliminar esta libertad de elección sin una decisión explícita de producto.

## Características anunciadas y límites pendientes de implementación

Las tarjetas de la landing (`apps/web/components/pricing.tsx`) y del onboarding
(`apps/web/lib/recommend-plan.ts`) deben mantener las mismas características y
descripciones para Emprendedor y Profesional.

**Emprendedor** anuncia actualmente:

* $0 al mes.
* Hasta 20 facturas mensuales.
* Conciliación manual y asistida; no automática.
<!-- * Reporte de flujo de caja. -->
* 2 espacios financieros.
* Hasta 5 invitados en total.
* Soporte por email.

**Profesional** anuncia actualmente:

* $699 al mes; el onboarding indica MXN.
* Prueba de 14 días.
* Facturas ilimitadas.
* Conciliación manual, asistida y automática.
* Automatizaciones avanzadas.
<!-- * Declaraciones de impuestos. -->
* Hasta 5 espacios financieros.
* Hasta 15 invitados en total.
* Soporte prioritario.

Los espacios financieros sustituyeron a “1 usuario” y “5 usuarios incluidos” en
estas tarjetas. Su creación y sus límites todavía no están implementados. El texto
actual de las tarjetas no lleva “Próximamente”; esto no demuestra disponibilidad.

Las tarjetas también anuncian los límites de invitados indicados arriba. Las
funcionalidades “Reporte de flujo de caja” de Emprendedor y “Declaraciones de
impuestos” de Profesional se conservan comentadas y ocultas por ahora.
Las invitaciones y la aplicación de estos límites todavía están pendientes de implementación.
Se conservan las opciones de tamaño del equipo del onboarding: Solo yo, 2–5,
6–10 y +10.

La landing conserva una tercera tarjeta **Empresa**, con precio “A medida”. Su
alcance y condiciones siguen pendientes de definición; no participa en la
recomendación del onboarding. Las prestaciones que aparecen en esa tarjeta no
deben tomarse como autorización para construirlas ni como evidencia de que existen.

Los precios y demás condiciones conservadas en la UI no sustituyen una definición
de facturación, suscripciones, soporte o límites aplicados por el backend.

## Espacios financieros: concepto acordado

Un espacio representa las finanzas personales o las de un negocio. Ejemplos:
“Mis Finanzas Personales” y “Luis Companies”. No confundirlo con una cuenta bancaria.

La idea es que una persona pueda gestionar varios espacios desde su cuenta y que
cada espacio mantenga separada su información financiera. La migración local
`supabase/migrations/20260916000100_create_financial_spaces.sql` prepara las tablas
`financial_spaces` y `financial_space_memberships`; el usuario confirmó que ya fue
aplicada en Supabase. Los espacios pueden ser `personal` o `business`, y las membresías usan
los roles fijos `owner`, `admin`, `member` y `viewer`.

La migración también prepara el RPC transaccional `create_financial_space`, que
crea el espacio y la membresía inicial `owner` para el usuario autenticado. El
primer espacio se registra mediante `complete_onboarding_with_financial_space`, un
RPC adicional que guarda también `user_onboarding` en la misma transacción. Las
invitaciones, cambios de rol, suscripciones y aplicación real de límites siguen
pendientes.

---

# 6. Modelo mental de navegación

El Sidebar principal de Finnancer debe representar **áreas funcionales del producto**, no cada acción individual.

La estructura actual definida es:

```text
Panel

Transacciones
├── Ingresos
├── Gastos
└── Transferencias

Facturación

Cuentas
├── Mis Cuentas
└── Conciliación Bancaria

Contactos

Contabilidad
├── Asientos contables
├── Libro diario
├── Libro mayor
├── Plan de cuentas
└── Balanza de comprobación

Impuestos
├── Resumen fiscal
├── IVA
├── ISR
└── Declaraciones

Reportes

──────────────

Ajustes
```

El apartado de Impuestos en el Sidebar y en la app se omitirá por ahora.

Se mantendrá pero no debe implementarse nada relacionado a lo que engloba Impuestos.

Apartado de Impuestos omitido por temas de complejidad para la primera versón de Finnancer

---

# 7. Significado de cada módulo

## Panel

Es el overview principal de Finnancer.

Debe proporcionar una visión rápida de la situación financiera del usuario.

Los KPI actuales del mockup incluyen:

* Ingresos.
* Gastos.
* Utilidad.
* Por cobrar.

El Panel no debe convertirse en una página donde se coloque toda la funcionalidad de la aplicación.

Su función principal es **resumir y ayudar a entender el estado financiero**.

---

# 8. Transacciones

Transacciones agrupa los movimientos financieros principales:

* Ingresos.
* Gastos.

No crear botones principales independientes para Ingresos y Gastos en el Sidebar.

La intención es mantenerlos conceptualmente juntos:

```text
Transacciones
├── Ingresos
└── Gastos
```

**Transacciones** representa el movimiento financiero.

---

# 9. Facturación

Facturación representa el proceso de facturación y sus documentos relacionados.

No asumir que Facturación es lo mismo que Ingresos.

Una factura puede generar o representar un ingreso, pero:

* Facturación = documento/proceso de facturación.
* Ingreso = movimiento financiero.

No mezclar ambos conceptos únicamente porque estén relacionados.

---

# 10. Cuentas

"Cuentas" representa las cuentas financieras del usuario o negocio.

Ejemplos conceptuales:

* Cuenta bancaria.
* Efectivo.
* Otras cuentas financieras.

**IMPORTANTE:**

No confundir "Cuentas" del Sidebar con el **Plan de cuentas** de Contabilidad.

Son conceptos diferentes.

```text
Cuentas
→ cuentas financieras donde existe/mueve dinero.

Plan de cuentas
→ estructura de cuentas contables.
```

Cuentas utiliza el mismo menú desplegable del Sidebar que las otras áreas:

* Mis Cuentas: `/app/cuentas`.
* Conciliación Bancaria: `/app/cuentas/conciliacion-bancaria`.

Se decidió conservar “Cuentas” porque incluye efectivo y otras cuentas financieras,
además de bancos. La conciliación compara movimientos bancarios con los registros
de Finnancer. Emprendedor contempla las modalidades manual y asistida; Profesional
añade la automática. El alcance operativo de cada modalidad sigue por definir.
Tener un enlace en el Sidebar no significa que su página o lógica estén implementadas.

---

# 11. Contactos

Contactos representa las personas u organizaciones relacionadas con la actividad financiera del usuario.

Conceptualmente incluye:

* Clientes.
* Proveedores.

Por ahora, Clientes y Proveedores deben manejarse dentro de la sección Contactos mediante tabs, filtros u otra separación interna.

No crear necesariamente dos opciones principales del Sidebar para ellos.

---

# 12. Contabilidad

Contabilidad contiene las funciones contables más especializadas.

Subsecciones definidas:

```text
Contabilidad
├── Asientos contables
├── Libro diario
├── Libro mayor
├── Plan de cuentas
└── Balanza de comprobación
```

Esta sección puede utilizar terminología contable más especializada porque el usuario que entra aquí está accediendo deliberadamente a herramientas contables.

No simplificar la contabilidad hasta hacerla incorrecta.

Tampoco asumir que el usuario necesariamente es contador.

---

# 13. Impuestos (OMITIR)

Impuestos agrupa las funciones fiscales.

Estructura conceptual:

```text
Impuestos
├── Resumen fiscal
├── IVA
├── ISR
└── Declaraciones
```

Esta sección debe mantenerse separada de Contabilidad.

Contabilidad y fiscalidad están relacionadas, pero no son exactamente lo mismo.

---

# 14. Reportes

Reportes concentra información financiera y contable presentada de manera analítica.

Ejemplos futuros podrían incluir:

* Reportes financieros.
* Reportes de ingresos y gastos.
* Reportes contables.
* Información para análisis.

No inventar reportes específicos que todavía no hayan sido definidos.

---

# 15. Ajustes

Ajustes contiene configuración del sistema y de la organización.

Estructura conceptual futura:

```text
Ajustes
├── General
├── Empresa
├── Usuarios y permisos
├── Suscripción
└── Integraciones
```

Estas subsecciones no necesitan aparecer directamente en el Sidebar principal.

---

# 16. Filosofía de UX

Finnancer debe priorizar:

* Claridad.
* Jerarquía visual.
* Simplicidad.
* Consistencia.
* Descubribilidad.
* Progresividad.

Evitar:

* Interfaces excesivamente cargadas.
* Terminología técnica innecesaria.
* Formularios enormes.
* Menús con demasiados elementos.
* Funcionalidades duplicadas.
* Abstracciones de software innecesarias.
* Componentes genéricos creados solamente por "buena arquitectura" cuando no aportan valor real.

---

# 17. Principio de no invención

Este principio es especialmente importante para agentes de IA.

**No inventar información de negocio.**

Si una funcionalidad, regla contable, dato de producto, precio, cálculo, categoría, requisito fiscal o comportamiento no está definido en el contexto del proyecto:

1. No asumirlo como hecho.
2. Revisar primero el código existente.
3. Revisar modelos, tipos, constantes, documentación y datos existentes.
4. Si sigue sin estar definido, señalar la incertidumbre.
5. Proponer una opción únicamente como propuesta, no como hecho.

No generar datos ficticios y presentarlos como datos reales de Finnancer.

---

# 18. Principio de no sobreingeniería

Finnancer está siendo desarrollado mientras se aprende y valida el producto.

Por lo tanto:

**No sobrearquitectar.**

Antes de crear:

* Abstracciones.
* Hooks genéricos.
* Providers.
* Sistemas de configuración.
* Design systems adicionales.
* Utilities complejas.
* Patrones avanzados.
* Capas innecesarias.

preguntarse:

> ¿Esta abstracción resuelve un problema real que ya existe en Finnancer?

Si la respuesta es no, mantener la implementación simple.

El código debe ser:

* Legible.
* Mantenible.
* Explicable.
* Fácil de modificar.

---

# 19. Regla para modificar código existente

Antes de cambiar una implementación existente:

1. Entender qué problema resuelve.
2. Revisar cómo se utiliza.
3. Identificar dependencias.
4. Mantener el comportamiento existente que no esté relacionado con la tarea.
5. Hacer el cambio mínimo necesario.

No refactorizar archivos completos solamente porque existe una forma diferente de escribirlos.

---

# 20. IA como herramienta de desarrollo

Finnancer utiliza herramientas de IA durante su desarrollo.

La IA puede utilizarse para:

* Scaffolding.
* Código repetitivo.
* Investigación.
* Propuestas de arquitectura.
* Refactors puntuales.
* Documentación.

Pero las decisiones finales de producto y arquitectura deben respetar el contexto de Finnancer.

El agente **no debe asumir que su primera solución es automáticamente la correcta**.

Si existen varias soluciones razonables, priorizar la que:

1. Sea más simple.
2. Sea consistente con el código existente.
3. Sea fácil de entender.
4. Resuelva exactamente el problema solicitado.

---

# 21. Stack y contexto técnico conocido

Finnancer utiliza actualmente tecnologías modernas de desarrollo web.

Contexto conocido:

* Next.js.
* React.
* TypeScript.
* Tailwind CSS.
* Supabase.
* Lucide React.
* Motion / `motion/react`.

No asumir que una tecnología adicional es necesaria sin revisar primero el proyecto.

No introducir dependencias nuevas si la funcionalidad puede implementarse razonablemente con las herramientas existentes.

Supabase Auth administra actualmente las identidades en `auth.users`. Las tablas
propias de la aplicación pueden relacionarse con ese identificador sin duplicar
contraseñas. El esquema `packages/database/prisma/schema.prisma` es un **borrador**,
confirmado como provisional por el usuario; no es el modelo definitivo ni prueba
que esas tablas existan en Supabase. No aplicarlo completo por iniciativa del agente.

---

# 22. Diseño visual

La landing alterna secciones oscuras y claras. La app dispone de temas light y dark,
y el onboarding utiliza una presentación clara. Respetar el tema y los estilos del
componente existente; no imponer una apariencia distinta por iniciativa del agente.

La dirección visual busca:

* Interfaz limpia.
* Espacios amplios.
* Bordes suaves.
* Componentes modernos.
* Buena jerarquía tipográfica.
* Interacciones discretas.
* Animaciones con propósito.

Los componentes personalizados deben adaptarse a los tokens del tema actual.

---

# 23. Paleta de referencia

Los estilos actuales de `apps/web/app/globals.css` utilizan el acento primario
`#46E24D`, tonos neutros y variables para los temas claro y oscuro. La anterior
referencia azul de este documento ya no describe la implementación actual.

No cambiar globalmente la identidad visual por iniciativa propia.

## Contenido y estructura de la landing

El mensaje principal actual es **“Tus finanzas, en un solo lugar”**, con el enfoque
“Finanzas personales y de negocio”. La descripción presenta ingresos, gastos,
cuentas y contabilidad con una experiencia clara y fácil de entender.

La actualización fue editorial: se conservaron la estructura, el orden de las
secciones, la composición visual y los comportamientos. Los iconos de las tarjetas
se ajustaron para corresponder a su contenido.

Estructura actual en `apps/web/components/landing.tsx`:

1. Navbar.
2. Hero y mockup del Panel.
3. Franja animada de públicos: finanzas personales, independientes, pequeños negocios y empresas.
4. Seis tarjetas: Facturación, Ingresos y gastos, Información financiera y fiscal,
   Conciliación bancaria, Cuentas financieras y Contabilidad.
5. Cuatro mensajes: Organiza, Consulta, Concilia y Entiende.
6. Cómo funciona: Cuéntanos sobre ti, Organiza tu información y Da seguimiento a tu dinero.
7. Precios.
8. Llamada a la acción: “Empieza a poner tus finanzas en orden”.
9. Footer.

La franja de públicos sustituyó a supuestas empresas clientes. Los cuatro mensajes
sustituyeron cifras de automatización, ahorro de tiempo, disponibilidad y cero
errores que no tenían respaldo. El mockup se identifica como “Datos de ejemplo”.

No reintroducir promesas de cierre fiscal automático, declaraciones con un clic,
compatibilidad fiscal con cualquier país, configuración en diez minutos, miles de
clientes o automatización total sin una decisión y evidencia que las sustenten.
No presentar los valores ilustrativos del mockup como resultados de clientes.

Todavía hay condiciones comerciales y enlaces de ejemplo pendientes de concretar,
incluidos varios `href="#"`. No inferir que existen API pública, integraciones,
servicios de demo o recursos de ayuda por una mención o un enlace en la landing.
`faq.tsx` existe, pero no se renderiza en `Landing`; sus textos antiguos no son una
fuente de capacidades confirmadas ni deben publicarse sin revisión.

---

# 24. Reglas para agentes

Antes de implementar una tarea:

### Primero

Entender:

* Qué está pidiendo la tarea.
* En qué módulo de Finnancer ocurre.
* Qué comportamiento existente puede verse afectado.
* Qué información está definida y cuál no.

### Después

Revisar el código relacionado.

### Finalmente

Implementar la solución más pequeña que cumpla con el objetivo.

---

# 25. Lo que un agente NO debe hacer

No:

* Inventar funcionalidades.
* Inventar datos.
* Inventar reglas contables.
* Inventar requisitos fiscales.
* Cambiar el modelo de negocio.
* Cambiar los planes de Finnancer sin indicación.
* Convertir Finnancer en un CRM para contadores.
* Convertir Finnancer en un ERP genérico.
* Crear módulos porque "todos los ERPs los tienen".
* Añadir dependencias sin necesidad.
* Hacer refactors masivos no solicitados.
* Cambiar la identidad visual global sin indicación.
* Cambiar la estructura del Sidebar sin consultar el contexto del producto.
* Crear abstracciones excesivas.
* Eliminar funcionalidades existentes sin comprobar su propósito.

---

# 26. Regla final

Cuando exista una duda entre:

**"Esto probablemente debería funcionar así"**

y

**"Esto está definido explícitamente en Finnancer"**

dar prioridad a lo que está explícitamente definido.

Si algo no está definido, marcarlo como una decisión pendiente en lugar de inventarlo.

> **Finnancer debe crecer a partir de decisiones de producto reales, no a partir de suposiciones del agente.**
