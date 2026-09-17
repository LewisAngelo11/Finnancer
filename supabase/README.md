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
RLS habilitado. Estará vacía hasta conectar el formulario: este cambio no guarda
respuestas desde la app ni modifica rutas, KPI, suscripciones o usuarios existentes.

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

El futuro endpoint debe enviar solo las columnas permitidas, validar las respuestas
y calcular la recomendación en el servidor. Para reintentos puede consultar el
registro y actualizarlo o devolverlo si ya existe; no necesita reenviar `user_id`
en un UPDATE. Las preferencias del Panel se modelarán por separado.

## Prueba local

`tests/user_onboarding.sql` se ejecuta con `psql -v ON_ERROR_STOP=1 -f ...` sobre
una **base PostgreSQL vacía y desechable**. Crea una simulación mínima de Auth y sus
roles, aplica la migración y verifica validaciones, aislamiento entre usuarios,
acceso anónimo, fechas y cascada. No ejecutar ese archivo de pruebas en Supabase.
No prueba la integración HTTP ni la sesión real de Supabase; eso corresponde al
siguiente paso, conectar el formulario.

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
usuarios existentes ni conecta todavía el formulario. Tampoco activa planes ni
aplica límites de espacios o invitados; esos límites dependerán del futuro modelo
de suscripciones.

La creación desde la aplicación se realizará mediante un RPC equivalente a:

```ts
supabase.rpc("create_financial_space", {
  space_name: "Luis Companies",
  space_type: "business",
  space_currency: "MXN",
});
```

El usuario autenticado solo puede consultar espacios y membresías a los que
pertenece. Un `owner` o `admin` puede actualizar los datos editables del espacio.
La migración solo permite insertar directamente la membresía inicial del creador;
las invitaciones, cambios de rol y eliminación de miembros se añadirán con su flujo
y políticas correspondientes.

`tests/financial_spaces.sql` valida la migración sobre una base PostgreSQL vacía y
desechable. No ejecutar ese archivo de pruebas en Supabase.
