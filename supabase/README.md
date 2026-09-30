# Persistencia del onboarding

La migración `migrations/20260912000100_create_user_onboarding.sql` crea únicamente
`public.user_onboarding`, su función de fechas, trigger y políticas RLS. No aplica
el esquema provisional de Prisma ni modifica las tablas administradas por Auth.

## Aplicación en Supabase

En el proyecto utilizado por Finnancer, abrir **SQL Editor → New query**, pegar
el contenido completo de la migración y ejecutar. La operación es transaccional:
si alguna instrucción falla, no deja una tabla parcialmente configurada.
Ejecutarla una sola vez; no usa `IF NOT EXISTS` para ocultar diferencias de esquema.

Verificar en Table Editor, esquema `public`, que aparezca `user_onboarding` con
RLS habilitado. La aplicación guarda el registro al finalizar el onboarding mediante
el RPC descrito en la sección de finalización atómica.

## Contrato de datos

- `user_id`: UUID de `auth.users`; único, con `auth.uid()` como valor por defecto.
- `scope`: `personal`, `negocio`, `ambas`.
- `personal_goal`: `understand_spending`, `save_consistently`, `plan_future`, `other`.
- `business_type`: `independent`, `small_business`, `company`, `other`.
- `team_size`: `solo`, `2_to_5`, `6_to_10`, `over_10`.
- `recommended_plan` y `selected_plan`: `emprendedor`, `profesional`.
- `questionnaire_version`: entero positivo, inicialmente `1`.
- `completed_at`: fecha de primera finalización generada por PostgreSQL.
- `updated_at`: fecha generada por PostgreSQL y renovada en cada actualización.

Las preguntas no aplicables deben enviarse como `null`. Personal requiere reto;
negocio requiere tipo de negocio; ambas requiere los dos. El equipo es obligatorio
en negocios no independientes y debe ser `null` en los otros casos. Los valores
corresponden a las opciones actuales, no a sus posiciones en la interfaz.

Solo se insertan cuestionarios completos. La presencia del registro indica que
finalizó el onboarding. El plan elegido es una preferencia, no un derecho de acceso
ni una activación de la prueba. Cada usuario autenticado puede leer, insertar o
actualizar sus propias respuestas; no borrar registros, cambiar el propietario ni
asignar fechas. No hay acceso anónimo. Al eliminar el usuario de Auth, su registro
se elimina en cascada.

El endpoint envía solo los valores validados y calcula nuevamente la recomendación
en el servidor. Las preferencias del Panel se modelarán por separado.

## Prueba local

`tests/user_onboarding.sql` se ejecuta con `psql -v ON_ERROR_STOP=1 -f ...` sobre
una **base PostgreSQL vacía y desechable**. Crea una simulación mínima de Auth y sus
roles, aplica la migración y verifica validaciones, aislamiento entre usuarios,
acceso anónimo, fechas y cascada. No ejecutar ese archivo de pruebas en Supabase.
No prueba la integración HTTP ni una sesión real de Supabase.

# Espacios financieros y membresías

La migración `migrations/20260916000100_create_financial_spaces.sql` crea:

- Los enums `financial_space_type` (`personal`, `business`) y
  `financial_space_role` (`owner`, `admin`, `member`, `viewer`).
- Las tablas `financial_spaces` y `financial_space_memberships`.
- Restricciones para nombres, moneda base y una sola membresía por usuario y espacio.
- Triggers para mantener `updated_at`.
- Políticas RLS y funciones auxiliares para consultar membresías sin recursión.
- La función transaccional `create_financial_space`, que crea un espacio y la
  membresía `owner` del usuario autenticado en una sola operación.

Aplicar esta migración después de la migración de onboarding. No crea espacios para
usuarios existentes. Tampoco activa planes ni aplica límites de espacios o
invitados; esos límites dependerán del futuro modelo de suscripciones.

La creación desde la aplicación se realizará mediante un RPC equivalente a:

```ts
supabase.rpc("create_financial_space", {
  space_name: "Luis Companies",
  space_type: "business",
  space_currency: "MXN",
});
```

El usuario autenticado solo puede consultar espacios y membresías a los que
pertenece. Después de aplicar
`migrations/20260929000200_restrict_financial_space_updates_to_owner.sql`, solo un
`owner` puede actualizar los datos editables del espacio. La pantalla de Ajustes
también solicita la contraseña actual antes de guardar cualquier cambio.
La migración solo permite insertar directamente la membresía inicial del creador;
las invitaciones, cambios de rol y eliminación de miembros se añadirán con su flujo
y políticas correspondientes.

`tests/financial_spaces.sql` valida la migración sobre una base PostgreSQL vacía y
desechable. No ejecutar ese archivo de pruebas en Supabase.

# Finalización atómica del onboarding

La migración `migrations/20260929000100_complete_onboarding_with_financial_space.sql`
debe aplicarse después de las dos migraciones anteriores. Crea el RPC
`complete_onboarding_with_financial_space`, utilizado por `/api/onboarding` para
guardar en una sola transacción:

- Las respuestas y el plan elegido en `user_onboarding`.
- El primer registro de `financial_spaces`.
- La membresía inicial `owner` en `financial_space_memberships`.

Si cualquiera de las tres operaciones falla, PostgreSQL revierte todo. La función
devuelve el UUID del nuevo espacio. `tests/complete_onboarding.sql` valida el caso
correcto, los intentos duplicados, el rollback y el bloqueo de usuarios anónimos;
no ejecutar ese archivo de pruebas en Supabase.
