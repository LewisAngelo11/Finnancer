# Finnancer — Contexto del producto

> Este archivo proporciona contexto de producto, negocio, UX y arquitectura conceptual para agentes de IA que trabajen en el proyecto Finnancer.
>
> Última actualización: 3 de diciembre de 2026. Distinguir siempre entre contenido comercial, decisiones de producto y funcionalidades implementadas.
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
Profesional. El onboarding crea un solo espacio; los restantes se podrán agregar
desde la app. Si el usuario eligió “Ambas”, el último paso también le pregunta si
quiere comenzar con un espacio personal o de negocio. Para los otros alcances, el
tipo se deduce automáticamente.

Al finalizar, `POST /api/onboarding` llama al RPC
`complete_onboarding_with_financial_space`, que en una sola transacción guarda
`user_onboarding` y crea el primer espacio con membresía `owner` (moneda `MXN`).
El nombre y el tipo sí se persisten. Los límites anunciados (2/5 espacios,
invitados) todavía no se aplican en backend.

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
fueron aplicadas en Supabase. La finalización atómica desde la interfaz ya está
habilitada. La configuración de KPI y las redirecciones para cuentas que ya
completaron el onboarding se abordarán después.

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
estas tarjetas. La creación del primer espacio en el onboarding sí está
implementada; los límites de cantidad de espacios e invitados todavía no se
aplican en backend. El texto actual de las tarjetas no lleva “Próximamente”;
esto no demuestra que todo lo anunciado esté disponible.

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
RPC adicional que guarda también `user_onboarding` en la misma transacción.
`GET/PATCH /api/financial-spaces/current` permite leer y editar el espacio actual
(PATCH restringido al `owner`, con confirmación de contraseña). Por ahora el
“espacio actual” se resuelve como la membresía más antigua del usuario.

Las invitaciones, cambios de rol, suscripciones, creación de espacios adicionales
desde la app y la aplicación real de límites siguen pendientes.

Migraciones posteriores (octubre 2026) en el repositorio:

* `20261013000100_create_financial_accounts.sql` — cuentas financieras.
* `20261020000100_create_contacts.sql` y `20261021000100_allow_contact_updates.sql`
  — contactos.
* `20261024000100_create_categories.sql` — categorías de ingreso/gasto.

Estas entidades ya tienen UI y API en la app. Confirmar en el entorno concreto si
las migraciones de octubre ya están aplicadas en Supabase antes de asumir que
existen en producción.

---

# 6. Modelo mental de navegación

El Sidebar principal de Finnancer debe representar **áreas funcionales del producto**, no cada acción individual.

La estructura **visible actualmente** en el Sidebar es:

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

Categorías

Contabilidad
├── Asientos contables
├── Libro diario
├── Libro mayor
├── Plan de cuentas
└── Balanza de comprobación

Reportes

──────────────

Ajustes
```

**Impuestos** se retiró del Sidebar (queda comentado en el código) por alcance de
la primera versión. No implementar nada relacionado con Impuestos hasta una
decisión explícita de producto. La estructura conceptual antigua
(Resumen fiscal, IVA, ISR, Declaraciones) se conserva solo como referencia
histórica, no como backlog activo.

Tener un enlace en el Sidebar no significa que su página o lógica estén
implementadas. Hoy tienen implementación real (con distintos grados de
persistencia): Panel base, Transacciones (UI), Mis Cuentas, Contactos, Categorías y Ajustes
del espacio. Facturación, Conciliación Bancaria, Contabilidad y Reportes siguen
principalmente como navegación.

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
* Transferencias.

No crear botones principales independientes para Ingresos, Gastos o Transferencias
en el Sidebar. Deben permanecer agrupados:

```text
Transacciones
├── Ingresos
├── Gastos
└── Transferencias
```

**Transacciones** representa el movimiento financiero.

## Estado actual (noviembre 2026)

La UI de Ingresos, Gastos y Transferencias está avanzada: listas con datos de
ejemplo, formularios, loaders y selectores conectados a datos reales de cuentas,
contactos y categorías. **Todavía no hay tabla ni API de persistencia** para
movimientos; los formularios hacen `preventDefault` y no guardan en Supabase.

La siguiente etapa fundamental del producto es definir e implementar la migración
y las reglas de negocio de transacciones en Supabase.

## Distinción conceptual

* **Ingreso** — dinero que entra al espacio (aumenta el saldo de una cuenta cuando
  está cobrado).
* **Gasto** — dinero que sale del espacio (disminuye el saldo de una cuenta cuando
  está pagado).
* **Transferencia** — movimiento de fondos **entre cuentas propias** del mismo
  espacio. No es ingreso ni gasto; solo redistribuye saldo. El formulario lo
  comunica explícitamente.

Las transferencias **no usan** el catálogo de categorías (`income` / `expense`).

## Campos y reglas visibles en los formularios (aún no persistidos)

Comunes a ingresos y gastos:

* Concepto, monto, fecha, hora, forma de pago, categoría, notas opcionales.
* Formas de pago en UI: efectivo, transferencia bancaria, tarjeta de crédito,
  tarjeta de débito, otro.
* El mapa UI de “cuentas compatibles” por forma de pago todavía no está alineado
  del todo con los tipos reales de `financial_accounts` (`bank`, `cash`,
  `savings`, `other`); no inventar tipos de cuenta nuevos solo para cuadrar el
  formulario.

Ingresos:

* Cliente requerido; se listan contactos cuyo `kind` no es solo `supplier`
  (incluye `client` y `both`).
* Categorías de tipo `income`.
* Estado: `Cobrado` | `Pendiente`. La cuenta destino solo aplica cuando está
  Cobrado.

Gastos:

* Proveedor opcional; se listan contactos cuyo `kind` no es solo `client`
  (incluye `supplier` y `both`).
* Categorías de tipo `expense`.
* Estado: `Pagado` | `Pendiente`. La cuenta origen solo aplica cuando está Pagado.

Transferencias:

* Cuenta de origen y cuenta destino (distintas), monto, fecha, hora, referencia,
  notas.
* Estado: `Completada` | `Pendiente`.
* Solo mueve saldo entre cuentas; no afecta totales de ingresos ni gastos.

## Categorías

El módulo `/app/categorias` reúne el catálogo de ingresos y gastos del
espacio actual. Usa `GET/POST/PATCH /api/categories` y la tabla `categories`.

* Las predeterminadas tienen `financial_space_id` nulo y son de solo lectura.
* Solo `owner` y `admin` pueden crear, editar, archivar o restaurar las
  personalizadas de su espacio. El tipo (`income` o `expense`) se fija al crear.
* El nombre es único entre las activas del mismo tipo y origen, por espacio
  para las personalizadas. La descripción admite hasta 280 caracteres.
* El historial conserva sus referencias al archivar. Los movimientos nuevos
  solo admiten categorías activas del tipo correspondiente. Si una plantilla
  usa una archivada, se elige una activa al registrar el movimiento.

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

## Estado actual — Mis Cuentas

**Mis Cuentas** está implementado con UI, API y tabla `financial_accounts`:

* Tipos: `bank`, `cash`, `savings`, `other`.
* Moneda por ahora solo `MXN`.
* Campos: nombre (1–80, único entre activas del espacio), institución opcional,
  `opening_balance`, `opening_balance_date` (no futura), `last_four` solo en
  `bank`/`savings`, `archived_at` (no hay delete; se archiva).
* Efectivo: `opening_balance` ≥ 0. Otras cuentas pueden ir negativas (p. ej.
  sobregiro).
* Escritura restringida a roles `owner` / `admin` del espacio.
* API: `GET/POST/PATCH /api/accounts`.
* Detalle de cuenta: resumen y gráfico de evolución; el saldo actual todavía se
  deriva del saldo de apertura (ingresos/gastos del periodo aún no impactan) y
  la serie del gráfico es preview.

**Conciliación Bancaria** sigue sin implementación operativa.

---

# 11. Contactos

Contactos representa las personas u organizaciones relacionadas con la actividad financiera del usuario.

Conceptualmente incluye:

* Clientes.
* Proveedores.
* Ambos (`both`).

Clientes y Proveedores se manejan dentro de Contactos mediante filtros u otra
separación interna. No crear dos opciones principales del Sidebar para ellos.

## Estado actual

Contactos tiene UI (lista, alta, edición, detalle), API y tabla `contacts`:

* `kind`: `client` | `supplier` | `both`.
* `person_type`: `individual` | `organization` | null.
* Campos: nombre (1–120), email, teléfono, RFC opcional (12 moral / 13 física,
  mayúsculas), `status` (`active` | `inactive`; el alta siempre crea activo).
* RFC único entre contactos activos del mismo espacio.
* Razón social fiscal y régimen fiscal se posponen hasta facturación.
* Escritura `owner` / `admin`. El PATCH actual no cambia `status`
  (activar/inactivar pendiente).
* API: `GET/POST/PATCH /api/contacts`.
* El detalle muestra pestañas de resumen/movimientos/facturas con datos de
  ejemplo mientras no existan transacciones ni facturas reales.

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

# 13. Impuestos (fuera de alcance de la primera versión)

Impuestos se retiró del Sidebar por complejidad y alcance de la primera versión.
No implementar Resumen fiscal, IVA, ISR ni Declaraciones hasta una decisión
explícita de producto.

Si en el futuro regresa, debe permanecer separado de Contabilidad: contabilidad y
fiscalidad están relacionadas, pero no son lo mismo.

Las menciones comerciales a impuestos en planes o landing (si existen comentadas)
no autorizan a construir el módulo.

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

## Modelo de datos implementado en migraciones (referencia)

| Dominio | Tabla / RPC principal | Estado en app |
|---|---|---|
| Onboarding | `user_onboarding`, RPC `complete_onboarding_with_financial_space` | Persistido |
| Espacios | `financial_spaces`, `financial_space_memberships`, RPC `create_financial_space` | Persistido (primer espacio) |
| Cuentas | `financial_accounts` | Persistido; saldo aún ≈ apertura |
| Contactos | `contacts` | Persistido |
| Categorías | `categories` (globales + personalizadas) | Persistido |
| Transacciones | — | Solo UI; **pendiente de migración** |

Cualquier migración nueva de ingresos, gastos o transferencias debe respetar:

* Aislamiento por `financial_space_id` y RLS vía membresías.
* Que una transferencia no sea ingreso ni gasto.
* Que el saldo de cuenta se derive de apertura + movimientos, no de un campo
  editable suelto.
* No inventar asientos contables automáticos ni reglas fiscales mientras esos
  módulos no estén definidos.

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

---

# 27. Brand Identity & Design Philosophy

Esta sección documenta la identidad de marca y la filosofía de diseño de Finnancer.
Sirve como guía creativa para tareas de UI, UX, branding y motion design.

No reemplaza las secciones 16 (Filosofía de UX), 22 (Diseño visual) ni 23 (Paleta de
referencia). Los tokens, el acento `#46E24D` y las reglas de tema siguen definidos
allí. No cambiar la identidad visual global por iniciativa del agente.

## Identidad de marca

Finnancer tiene una identidad visual y conceptual inspirada en los bosques y la
naturaleza, en particular por lo que representan: crecimiento, estabilidad,
tranquilidad, equilibrio y conexión.

La naturaleza es una fuente de inspiración artística y filosófica. No es una
temática decorativa obligatoria ni una instrucción para llenar la interfaz de
motivos naturales.

## Principios de marca

Los cuatro pilares de Finnancer son:

* **Growth — Crecimiento** (ícono `Sprout`): ayudar al usuario a construir un futuro financiero mejor.
* **Stability — Estabilidad** (ícono `TreePine`): transmitir confianza, seguridad, tranquilidad y control.
* **Simplicity — Simplicidad** (ícono `Leaf`): hacer comprensible lo que tradicionalmente resulta complicado.
* **Harmony — Armonía** (ícono `Wind`): conseguir que la interfaz, las animaciones y la funcionalidad convivan de forma natural.

En la landing, la copia visible usa los nombres en español. No volver a publicarlos
en inglés sin una decisión explícita. Esa sección de filosofía sustituye los cuatro
mensajes “Organiza, Consulta, Concilia y Entiende” descritos en el punto 5 de la
sección 23; esa lista ya no describe la landing actual.

## Logotipo y simbolismo

El logotipo de Finnancer se compone de un círculo verde, seis nodos circulares y
una estructura central ramificada.

Su lectura conceptual se asocia con el crecimiento, la conexión, el equilibrio, la
naturaleza, la tecnología y la organización de un ecosistema financiero.

No redibujar el símbolo, cambiar su color ni reinterpretarlo en la interfaz sin
una indicación explícita.

## Lenguaje visual

* Minimalismo intencional.
* Estética moderna, sobria y sofisticada.
* Paleta predominantemente monocromática, con acentos verdes. Los valores concretos siguen en la sección 23.
* Uso consciente del espacio negativo.
* Jerarquía visual y tipográfica clara.
* Referencias naturales sutiles, nunca competitivas con el contenido.
* Evitar diseños genéricos, repetitivos o excesivamente decorativos.
* Diseño responsive, adaptado a cada contexto de uso y no solo reducido de la versión de escritorio.

## Lenguaje de movimiento

GSAP es la herramienta principal para las animaciones de marca y de transición
espacial de Finnancer. Motion sigue presente en partes de la app; no sustituirlo
de forma masiva solo por esta guía.

El movimiento debe transmitir naturalidad, continuidad espacial, fluidez e
intencionalidad. No animar por decorar.

Patrones de referencia:

* Shared Element Transitions.
* Container Transform.
* Origin-based Zoom Transitions.
* Spatial Transitions.
* Ambient Motion.
* Staggered Animations.
* Custom Easing Curves.
* Scroll-triggered Reveals.

macOS, en particular Quick Look del Finder, es una referencia de diseño de
interacción: el elemento de origen se transforma en la superficie de destino y
regresa a ese origen.

Implementaciones actuales que representan esta filosofía:

* Los modales de autenticación se expanden desde el botón que los abre y regresan a ese mismo origen al cerrarse.
* El hero usa un bosque monocromático y hojas con movimiento ambiental.
* La navegación móvil oscurece y desenfoca el fondo, y los enlaces entran animados. No usar un sidebar convencional como menú móvil de la landing.

Las animaciones deben respetar el rendimiento, la accesibilidad y
`prefers-reduced-motion`. Si el usuario pide reducir el movimiento, el contenido
debe verse completo y sin animación.

## Experiencia de marketing y experiencia de producto

Las experiencias de marketing, como la landing, admiten más libertad artística:
composiciones cinematográficas, movimiento ambiental y narrativa visual.

Dentro de la aplicación financiera prevalecen la productividad, la claridad, la
precisión, la accesibilidad y la facilidad de uso.

La identidad natural debe mantenerse de forma sutil en el producto y no
interferir con lo que el usuario está haciendo. Una referencia decorativa que
compite con una tabla, un formulario o un saldo está fuera de esta guía.

## Filosofía de diseño

La identidad de Finnancer surge de un proceso creativo iterativo y exploratorio.
Está en evolución y puede incorporar ideas nuevas durante el desarrollo. Estas
decisiones se documentan aquí cuando se confirman; no se dan por hechas solo
porque aparezcan en una exploración.

Estos principios son una guía creativa y contextual. No son restricciones rígidas
ni una licencia para rediseñar pantallas que no forman parte de la tarea.

Principio conceptual de marca:

> **Inspirado en la naturaleza. Diseñado para el crecimiento.**
