begin;

-- Transacciones frecuentes: atajos de captura para ingresos, gastos y transferencias.
-- No son movimientos: no afectan saldos ni aparecen en listados de transacciones.
-- Al usarlas, el formulario se prellena y se crea una transacción normal.
-- Reutiliza los enums de transactions: transaction_type, transaction_payment_method
-- y transaction_status. No se crean enums nuevos.
create table public.frequent_transactions (
    id uuid primary key default gen_random_uuid(),
    financial_space_id uuid not null references public.financial_spaces (id) on delete cascade,
    name text not null,
    type public.transaction_type not null,
    concept text not null,
    payment_method public.transaction_payment_method,
    default_amount numeric(14, 2),
    reference text,
    from_account_id uuid references public.financial_accounts (id) on delete set null,
    to_account_id uuid references public.financial_accounts (id) on delete set null,
    contact_id uuid references public.contacts (id) on delete set null,
    category_id uuid references public.categories (id) on delete restrict,
    default_status public.transaction_status not null default 'pending',
    notes text,
    created_by uuid default auth.uid() references auth.users (id) on delete set null,
    created_at timestamptz not null default statement_timestamp(),
    updated_at timestamptz not null default statement_timestamp(),
    archived_at timestamptz,

    constraint frequent_transactions_name_trimmed check (
        name = btrim(name)
    ),
    constraint frequent_transactions_name_length check (
        char_length(name) between 1 and 80
    ),
    constraint frequent_transactions_concept_trimmed check (
        concept = btrim(concept)
    ),
    constraint frequent_transactions_concept_length check (
        char_length(concept) between 1 and 120
    ),
    -- Sin monto por defecto se guarda como null, nunca como 0.
    constraint frequent_transactions_default_amount_positive check (
        default_amount is null
        or default_amount > 0
    ),
    constraint frequent_transactions_reference_valid check (
        reference is null
        or (
            char_length(reference) between 1 and 120
            and reference = btrim(reference)
        )
    ),
    constraint frequent_transactions_notes_valid check (
        notes is null
        or (
            char_length(notes) between 1 and 280
            and notes = btrim(notes)
        )
    ),
    constraint frequent_transactions_archive_date check (
        archived_at is null or archived_at >= created_at
    ),

    -- Estado por defecto válido según el tipo. 'cancelled' no aplica a un atajo.
    constraint frequent_transactions_status_income_valid check (
        type <> 'income'
        or default_status in ('pending', 'collected')
    ),
    constraint frequent_transactions_status_expense_valid check (
        type <> 'expense'
        or default_status in ('pending', 'paid')
    ),
    constraint frequent_transactions_status_transfer_valid check (
        type <> 'transfer'
        or default_status in ('pending', 'completed')
    ),

    -- Ingreso / gasto: forma de pago y categoría obligatorias; sin la cuenta “del otro lado”.
    constraint frequent_transactions_income_expense_fields check (
        type = 'transfer'
        or (
            payment_method is not null
            and category_id is not null
            and (
                (type = 'income' and from_account_id is null)
                or (type = 'expense' and to_account_id is null)
            )
        )
    ),

    -- Transferencia: sin forma de pago, categoría ni contacto.
    constraint frequent_transactions_transfer_fields check (
        type <> 'transfer'
        or (
            payment_method is null
            and category_id is null
            and contact_id is null
        )
    ),

    -- En pending las cuentas son opcionales.
    -- Estado liquidado por defecto: ingreso → to; gasto → from;
    -- transferencia → from y to distintas.
    constraint frequent_transactions_settled_accounts check (
        default_status = 'pending'
        or (
            default_status = 'collected'
            and type = 'income'
            and to_account_id is not null
        )
        or (
            default_status = 'paid'
            and type = 'expense'
            and from_account_id is not null
        )
        or (
            default_status = 'completed'
            and type = 'transfer'
            and from_account_id is not null
            and to_account_id is not null
            and from_account_id <> to_account_id
        )
    ),

    -- Si ambas cuentas vienen en una transferencia (también en pending), deben ser distintas.
    constraint frequent_transactions_transfer_accounts_distinct check (
        type <> 'transfer'
        or from_account_id is null
        or to_account_id is null
        or from_account_id <> to_account_id
    )
);

-- Nombre único entre los frecuentes activos de un espacio, sin distinguir mayúsculas.
-- Un frecuente archivado libera su nombre.
create unique index frequent_transactions_space_active_name_unique
on public.frequent_transactions (financial_space_id, lower(name))
where archived_at is null;

-- Listados y aislamiento por espacio financiero.
create index frequent_transactions_space_idx
on public.frequent_transactions (financial_space_id);

-- Frecuentes creados por un usuario; base para el permiso de edición de los member.
create index frequent_transactions_created_by_idx
on public.frequent_transactions (created_by);

comment on index public.frequent_transactions_space_active_name_unique is
    'Evita dos frecuentes activos con el mismo nombre en un espacio. Los archivados liberan su nombre.';
comment on index public.frequent_transactions_space_idx is
    'Acelera consultas de transacciones frecuentes de un espacio financiero.';
comment on index public.frequent_transactions_created_by_idx is
    'Acelera la búsqueda de frecuentes creados por un usuario.';

comment on table public.frequent_transactions is
    'Atajos de captura de ingresos, gastos y transferencias. No son movimientos: no afectan saldos. Al usarlos se prellena el formulario y se crea una transacción normal.';
comment on column public.frequent_transactions.financial_space_id is
    'Espacio al que pertenece el frecuente. Aísla la información entre espacios.';
comment on column public.frequent_transactions.name is
    'Nombre con el que el usuario reconoce el frecuente. No sustituye el concepto de la transacción.';
comment on column public.frequent_transactions.type is
    'income = ingreso. expense = gasto. transfer = movimiento entre cuentas propias.';
comment on column public.frequent_transactions.concept is
    'Concepto con el que se prellena la transacción.';
comment on column public.frequent_transactions.payment_method is
    'Forma de pago del ingreso o gasto. Null en transferencias.';
comment on column public.frequent_transactions.default_amount is
    'Monto por defecto. Null significa que el monto se pide al usar el frecuente.';
comment on column public.frequent_transactions.reference is
    'Referencia externa opcional (por ejemplo SPEI). Null cuando no aplica.';
comment on column public.frequent_transactions.from_account_id is
    'Cuenta de salida por defecto: gasto liquidado u origen de transferencia. Null en ingresos.';
comment on column public.frequent_transactions.to_account_id is
    'Cuenta de entrada por defecto: ingreso liquidado o destino de transferencia. Null en gastos.';
comment on column public.frequent_transactions.contact_id is
    'Cliente o proveedor por defecto. Null cuando no aplica y siempre null en transferencias.';
comment on column public.frequent_transactions.category_id is
    'Categoría de ingreso o gasto por defecto. Null en transferencias.';
comment on column public.frequent_transactions.default_status is
    'Estado con el que se prellena la transacción. pending o su estado liquidado según el tipo; nunca cancelled.';
comment on column public.frequent_transactions.notes is
    'Notas opcionales con las que se prellena la transacción. Null cuando no hay notas.';
comment on column public.frequent_transactions.created_by is
    'Dato de auditoría. El acceso se determina mediante las membresías del espacio.';
comment on column public.frequent_transactions.archived_at is
    'Fecha de archivo. La fila se conserva. No se elimina.';

alter table public.frequent_transactions enable row level security;

revoke all on table public.frequent_transactions from public, anon, authenticated;
grant select on table public.frequent_transactions to authenticated;

grant insert (
    financial_space_id, name, type, concept, payment_method,
    default_amount, reference, from_account_id, to_account_id,
    contact_id, category_id, default_status, notes
) on table public.frequent_transactions to authenticated;

grant update (
    name, concept, payment_method, default_amount,
    reference, from_account_id, to_account_id,
    contact_id, category_id, default_status, notes, archived_at
) on table public.frequent_transactions to authenticated;

-- Permisos de lectura en todos los roles
create policy frequent_transactions_select_visible
on public.frequent_transactions
for select
to authenticated
using (public.is_financial_space_member(financial_space_id));

-- Solo owner, admin y member pueden insertar transacciones frecuentes
create policy frequent_transactions_insert
on public.frequent_transactions
for insert
with check (
    public.has_financial_space_role(
        financial_space_id,
        array['owner', 'admin', 'member']::public.financial_space_role[]
    )
);

-- Owner y admin: pueden actualizar cualquier transacción frecuente
-- de los espacios donde tienen esos roles.
create policy frequent_transactions_update
on public.frequent_transactions
for update
using (
    public.has_financial_space_role(
        financial_space_id,
        array['owner', 'admin']::public.financial_space_role[]
    )
)
with check (
    public.has_financial_space_role(
        financial_space_id,
        array['owner', 'admin']::public.financial_space_role[]
    )
);

-- Member: solamente puede actualizar sus propias transacciones frecuentes.
create policy frequent_transactions_update_own
on public.frequent_transactions
for update
using (
    created_by = (select auth.uid())
    and public.has_financial_space_role(
        financial_space_id,
        array['member']::public.financial_space_role[]
    )
)
with check (
    created_by = (select auth.uid())
    and public.has_financial_space_role(
        financial_space_id,
        array['member']::public.financial_space_role[]
    )
);

create trigger frequent_transactions_set_updated_at
before update on public.frequent_transactions
for each row execute procedure public.set_financial_space_updated_at();



commit;
