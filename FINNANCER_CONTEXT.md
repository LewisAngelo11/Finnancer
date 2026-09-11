# Finnancer — Contexto del producto

> Este archivo proporciona contexto de producto, negocio, UX y arquitectura conceptual para agentes de IA que trabajen en el proyecto Finnancer.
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

El onboarding está diseñado para tener **3 etapas de contenido**, precedidas por el registro:

1. Crear cuenta / Registro.
2. Sobre ti.
3. Sobre tu negocio/finanzas.
4. Casi listo / recomendación de plan.

Aunque visualmente se muestran cuatro pasos, el registro ocurre antes del componente principal de preguntas.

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

---

# 6. Modelo mental de navegación

El Sidebar principal de Finnancer debe representar **áreas funcionales del producto**, no cada acción individual.

La estructura actual definida es:

```text
Panel

Transacciones
├── Ingresos
└── Gastos

Facturación

Cuentas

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

# 13. Impuestos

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

---

# 22. Diseño visual

Finnancer utiliza una interfaz predominantemente clara/light.

La dirección visual busca:

* Interfaz limpia.
* Espacios amplios.
* Bordes suaves.
* Componentes modernos.
* Buena jerarquía tipográfica.
* Interacciones discretas.
* Animaciones con propósito.

La interfaz no debe transformarse a dark mode por iniciativa del agente.

---

# 23. Paleta de referencia

Paleta de azul utilizada como referencia para Finnancer:

```text
#006eff
#0058cc
#00449e
#003a82
#06326d
#041f48
```

La interfaz actual también utiliza tonos neutros y fondos claros.

No cambiar globalmente la identidad visual por iniciativa propia.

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
