begin;

-- Transacciones: ingresos, gastos y transferencias de un espacio financiero.
-- Tipos disponibles para el formulario de transacciones
create type public.transaction_type as enum (
    'income',
    'expense',
    'transfer'
);

create type public.transaction_payment_method as enum (
    'cash',
    'debit_card',
    'bank_transfer',
    'other'
);

create type public.transaction_status as enum (
    'pending',
    'collected',
    'paid',
    'completed',
    'cancelled'
);

-- Movimientos financieros del espacio. El saldo de cuenta se calcula; no se guarda aquí.
-- Ingreso: dinero entra → to_account_id. Gasto: dinero sale → from_account_id.
-- Transferencia: from_account_id → to_account_id.
create table public.transactions (
    id uuid primary key default gen_random_uuid(),
    financial_space_id uuid not null
        references public.financial_spaces (id) on delete cascade,
    type public.transaction_type not null,
    concept text not null,
    -- Null solo en transferencias.
    payment_method public.transaction_payment_method,
    amount numeric(14, 2) not null,
    occurred_at timestamptz not null,
    reference text,
    -- Gasto / origen de transferencia.
    from_account_id uuid references public.financial_accounts (id) on delete set null,
    -- Ingreso / destino de transferencia.
    to_account_id uuid references public.financial_accounts (id) on delete set null,
    contact_id uuid references public.contacts (id) on delete set null,
    -- Null solo en transferencias.
    category_id uuid references public.categories (id) on delete restrict,
    status public.transaction_status not null default 'pending',
    notes text,
    created_by uuid default auth.uid()
        references auth.users (id) on delete set null,
    created_at timestamptz not null default statement_timestamp(),
    updated_at timestamptz not null default statement_timestamp(),

    constraint transactions_concept_trimmed check (
        concept = btrim(concept)
    ),
    constraint transactions_concept_length check (
        char_length(concept) between 1 and 120
    ),
    constraint transactions_amount_positive check (
        amount > 0
    ),
    constraint transactions_reference_valid check (
        reference is null
        or (
            char_length(reference) between 1 and 120
            and reference = btrim(reference)
        )
    ),
    constraint transactions_notes_valid check (
        notes is null
        or (
            char_length(notes) between 1 and 280
            and notes = btrim(notes)
        )
    ),

    -- Estado válido según el tipo.
    constraint transactions_status_income_valid check (
        type <> 'income'
        or status in ('pending', 'collected', 'cancelled')
    ),
    constraint transactions_status_expense_valid check (
        type <> 'expense'
        or status in ('pending', 'paid', 'cancelled')
    ),
    constraint transactions_status_transfer_valid check (
        type <> 'transfer'
        or status in ('pending', 'completed', 'cancelled')
    ),

    -- Ingreso / gasto: forma de pago y categoría obligatorias; sin la cuenta “del otro lado”.
    constraint transactions_income_expense_fields check (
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
    constraint transactions_transfer_fields check (
        type <> 'transfer'
        or (
            payment_method is null
            and category_id is null
            and contact_id is null
        )
    ),

    -- En pending/cancelled las cuentas son opcionales.
    -- Liquidado: ingreso → to; gasto → from; transferencia → from y to distintas.
    constraint transactions_settled_accounts check (
        status in ('pending', 'cancelled')
        or (
            status = 'collected'
            and type = 'income'
            and to_account_id is not null
        )
        or (
            status = 'paid'
            and type = 'expense'
            and from_account_id is not null
        )
        or (
            status = 'completed'
            and type = 'transfer'
            and from_account_id is not null
            and to_account_id is not null
            and from_account_id <> to_account_id
        )
    ),

    -- Si ambas cuentas vienen en una transferencia (también en pending), deben ser distintas.
    constraint transactions_transfer_accounts_distinct check (
        type <> 'transfer'
        or from_account_id is null
        or to_account_id is null
        or from_account_id <> to_account_id
    )
);

-- Listados y aislamiento por espacio financiero.
create index transactions_financial_space_idx
on public.transactions (financial_space_id);

-- Ordenar y filtrar movimientos por fecha/hora.
create index transactions_occurred_at_idx
on public.transactions (occurred_at);

-- Gastos y salidas de transferencia de una cuenta; base para calcular saldo.
create index transactions_from_account_idx
on public.transactions (from_account_id);

-- Ingresos y entradas de transferencia a una cuenta; base para calcular saldo.
create index transactions_to_account_idx
on public.transactions (to_account_id);

-- Historial de movimientos ligados a un cliente o proveedor.
create index transactions_contact_idx
on public.transactions (contact_id);

-- Totales y listados por categoría de ingreso o gasto.
create index transactions_category_idx
on public.transactions (category_id);

comment on index public.transactions_financial_space_idx is
    'Acelera consultas de transacciones de un espacio financiero.';
comment on index public.transactions_occurred_at_idx is
    'Acelera listados y filtros por fecha del movimiento.';
comment on index public.transactions_from_account_idx is
    'Acelera movimientos que salen de una cuenta (gastos y origen de transferencias).';
comment on index public.transactions_to_account_idx is
    'Acelera movimientos que entran a una cuenta (ingresos y destino de transferencias).';
comment on index public.transactions_contact_idx is
    'Acelera el historial de transacciones de un contacto.';
comment on index public.transactions_category_idx is
    'Acelera consultas agrupadas o filtradas por categoría.';

comment on table public.transactions is
    'Movimientos financieros de un espacio: ingresos, gastos y transferencias. El saldo de cuenta se calcula a partir de estos registros; no se guarda aquí.';
comment on column public.transactions.financial_space_id is
    'Espacio al que pertenece el movimiento. Aísla la información entre espacios.';
comment on column public.transactions.type is
    'income = ingreso. expense = gasto. transfer = movimiento entre cuentas propias. No se mezcla con facturación ni asientos contables.';
comment on column public.transactions.concept is
    'Descripción corta del movimiento visible para el usuario.';
comment on column public.transactions.payment_method is
    'Forma de pago del ingreso o gasto. Null en transferencias.';
comment on column public.transactions.amount is
    'Monto del movimiento. Siempre positivo; el sentido lo define el tipo y las cuentas.';
comment on column public.transactions.occurred_at is
    'Momento del movimiento (timestamptz). Puede ser futuro para programados o recurrentes.';
comment on column public.transactions.reference is
    'Referencia externa opcional (por ejemplo SPEI). Null cuando no aplica.';
comment on column public.transactions.from_account_id is
    'Cuenta de salida: obligatoria al liquidar un gasto; origen al completar una transferencia. Null en ingresos.';
comment on column public.transactions.to_account_id is
    'Cuenta de entrada: obligatoria al liquidar un ingreso; destino al completar una transferencia. Null en gastos.';
comment on column public.transactions.contact_id is
    'Cliente o proveedor opcional en ingresos y gastos. Null en transferencias.';
comment on column public.transactions.category_id is
    'Categoría de ingreso o gasto. Null en transferencias.';
comment on column public.transactions.status is
    'pending = sin impacto en saldo. collected/paid/completed = liquidados. cancelled = solo desde pending.';
comment on column public.transactions.notes is
    'Notas internas opcionales. Null cuando no hay notas.';
comment on column public.transactions.created_by is
    'Dato de auditoría. El acceso se determina mediante las membresías del espacio.';

-- Reutiliza la función existente que solo renueva updated_at.
create trigger transactions_set_updated_at
before update on public.transactions
for each row execute procedure public.set_financial_space_updated_at();

alter table public.transactions enable row level security;

-- Enums solo usables por authenticated (mismo patrón que cuentas/contactos/categorías).
revoke all on type public.transaction_type from public, anon, authenticated;
revoke all on type public.transaction_payment_method from public, anon, authenticated;
revoke all on type public.transaction_status from public, anon, authenticated;
grant usage on type public.transaction_type to authenticated;
grant usage on type public.transaction_payment_method to authenticated;
grant usage on type public.transaction_status to authenticated;

-- Sin acceso anónimo ni borrado: las transacciones se conservan.
revoke all on table public.transactions from public, anon, authenticated;

-- Conceder permiso de consulta
grant select on table public.transactions to authenticated;

grant insert (
    financial_space_id, type, concept, payment_method,
    amount, occurred_at, reference, from_account_id,
    to_account_id, contact_id, category_id, status, notes
) on table public.transactions to authenticated;

grant update (
    concept, payment_method,
    amount, occurred_at, reference, from_account_id,
    to_account_id, contact_id, category_id, status, notes
) on table public.transactions to authenticated;

-- Permisos de lectura en todos los roles
create policy transactions_select_visible
on public.transactions
for select
to authenticated
using (public.is_financial_space_member(financial_space_id));

-- Solo owner, admin y member pueden insertar transacciones
create policy transactions_insert
on public.transactions
for insert
with check (
    public.has_financial_space_role(
        financial_space_id,
        array['owner', 'admin', 'member']::public.financial_space_role[]
    )
);

-- Owner y admin: pueden actualizar cualquier transacción
-- de los espacios donde tienen esos roles.
create policy transactions_update
on public.transactions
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

-- Member: solamente puede actualizar sus propias transacciones.
create policy transactions_update_own
on public.transactions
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

-- Validaciones de referencias: asserts de una responsabilidad + trigger orquestador.
-- p_side distingue mensajes de from/to sin duplicar la regla.
create function public.assert_transaction_account(
    p_space_id uuid,
    p_account_id uuid,
    p_side text
)
returns void
language plpgsql
set search_path = ''
as $$
begin
    if p_account_id is null then
        return;
    end if;

    if not exists (
        select 1
        from public.financial_accounts a
        where a.id = p_account_id
        and a.financial_space_id = p_space_id
        and a.archived_at is null
    ) then
        if p_side = 'from' then
        raise exception 'transactions_from_account_invalid'
            using errcode = '23514';
        else
        raise exception 'transactions_to_account_invalid'
            using errcode = '23514';
        end if;
    end if;
end;
$$;

create function public.assert_transaction_contact(
    p_space_id uuid,
    p_contact_id uuid
)
returns void
language plpgsql
set search_path = ''
as $$
begin
    if p_contact_id is null then
        return;
    end if;

    if not exists (
        select 1
        from public.contacts c
        where c.id = p_contact_id
        and c.financial_space_id = p_space_id
    ) then
        raise exception 'transactions_contact_space_mismatch'
        using errcode = '23514';
    end if;
end;
$$;

-- Globales (financial_space_id null) o personalizadas del espacio.
create function public.assert_transaction_category(
    p_space_id uuid,
    p_category_id uuid
)
returns void
language plpgsql
set search_path = ''
as $$
begin
    if p_category_id is null then
        return;
    end if;

    if not exists (
        select 1
        from public.categories c
        where c.id = p_category_id
        and (
            c.financial_space_id is null
            or c.financial_space_id = p_space_id
        )
    ) then
        raise exception 'transactions_category_space_mismatch'
        using errcode = '23514';
    end if;
end;
$$;

-- SECURITY DEFINER: el trigger debe poder llamar asserts aunque authenticated
-- no tenga EXECUTE (revocado a propósito para que no sean RPC).
create function public.validate_transaction_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    perform public.assert_transaction_account(
        new.financial_space_id,
        new.from_account_id,
        'from'
    );
    perform public.assert_transaction_account(
        new.financial_space_id,
        new.to_account_id,
        'to'
    );
    perform public.assert_transaction_contact(
        new.financial_space_id,
        new.contact_id
    );
    perform public.assert_transaction_category(
        new.financial_space_id,
        new.category_id
    );

    return new;
end;
$$;

create trigger transactions_validate_row
before insert or update on public.transactions
for each row
execute function public.validate_transaction_row();

-- Revokar permisos a las funciones internas, que sean solo para el sistema
revoke all on function public.assert_transaction_account(uuid, uuid, text)
    from public, anon, authenticated;
revoke all on function public.assert_transaction_contact(uuid, uuid)
    from public, anon, authenticated;
revoke all on function public.assert_transaction_category(uuid, uuid)
    from public, anon, authenticated;
revoke all on function public.validate_transaction_row()
    from public, anon, authenticated;

-- Verificar el cambio de estatus de una transacción en base a las reglas de negocio
create function public.validate_transaction_status_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if old.status = new.status then
        return new;
    end if;

    if old.status in ('collected', 'paid', 'completed', 'cancelled') then
        raise exception 'transactions_status_transition_invalid'
            using errcode = '23514';
    end if;
    
    return new;
end;
$$;

create trigger validate_transaction_status_transition
before update of status on public.transactions
for each row
execute function public.validate_transaction_status_transition();

-- Verificar que la transacción y la categoría sean del mismo tipo y no debe estar archivada.
-- category_type y transaction_type son enums distintos; se comparan por texto.
create function public.validate_transaction_category_type()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if new.category_id is not null then
        if not exists (
            select 1
            from public.categories c
            where c.id = new.category_id
            and c.type::text = new.type::text
            and c.archived_at is null
        ) then
            raise exception 'transactions_category_type_mismatch'
                using errcode = '23514';
        end if;
    end if;

    return new;
end;
$$;

create trigger validate_transaction_category_type
before insert or update of type, category_id on public.transactions
for each row
execute function public.validate_transaction_category_type();

-- Contacto opcional: kind correcto + active. Transfer no admite contacto.
create function public.validate_transaction_contact_type()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if new.contact_id is null then
        return new;
    end if;

    if new.type = 'transfer' then
        raise exception 'transactions_contact_type_mismatch'
            using errcode = '23514';
    end if;

    case new.type
        when 'income' then
            if not exists (
                select 1
                from public.contacts c
                where c.id = new.contact_id
                and c.kind in ('client', 'both')
                and c.status = 'active'
            ) then
                raise exception 'transactions_contact_type_mismatch'
                    using errcode = '23514';
            end if;
        when 'expense' then
            if not exists (
                select 1
                from public.contacts c
                where c.id = new.contact_id
                and c.kind in ('supplier', 'both')
                and c.status = 'active'
            ) then
                raise exception 'transactions_contact_type_mismatch'
                    using errcode = '23514';
            end if;
    end case;

    return new;
end;
$$;

create trigger validate_transaction_contact_type
before insert or update of type, contact_id on public.transactions
for each row
execute function public.validate_transaction_contact_type();

-- Forma de pago ↔ tipo de cuenta. Sin cuenta (pending) no valida compatibilidad.
-- Ingreso usa to_account_id; gasto usa from_account_id.
create function public.validate_payment_method_account()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
    v_account_id uuid;
begin
    if new.payment_method is null then
        return new;
    end if;

    if new.type = 'income' then
        v_account_id := new.to_account_id;
    elsif new.type = 'expense' then
        v_account_id := new.from_account_id;
    else
        return new;
    end if;

    -- En pending la cuenta es opcional.
    if v_account_id is null then
        return new;
    end if;

    case new.payment_method
        when 'cash' then
            if not exists (
                select 1
                from public.financial_accounts a
                where a.id = v_account_id
                and a.type = 'cash'
                and a.archived_at is null
            ) then
                raise exception 'transactions_payment_method_account_mismatch'
                    using errcode = '23514';
            end if;
        when 'bank_transfer' then
            if not exists (
                select 1
                from public.financial_accounts a
                where a.id = v_account_id
                and a.type in ('bank', 'savings')
                and a.archived_at is null
            ) then
                raise exception 'transactions_payment_method_account_mismatch'
                    using errcode = '23514';
            end if;
        when 'debit_card' then
            if not exists (
                select 1
                from public.financial_accounts a
                where a.id = v_account_id
                and a.type = 'bank'
                and a.archived_at is null
            ) then
                raise exception 'transactions_payment_method_account_mismatch'
                    using errcode = '23514';
            end if;
        when 'other' then
            if not exists (
                select 1
                from public.financial_accounts a
                where a.id = v_account_id
                and a.type in ('cash', 'bank', 'savings', 'other')
                and a.archived_at is null
            ) then
                raise exception 'transactions_payment_method_account_mismatch'
                    using errcode = '23514';
            end if;
        else
            raise exception 'transactions_payment_method_invalid'
                using errcode = '23514';
    end case;

    return new;
end;
$$;

create trigger validate_payment_method_account
before insert or update of type, payment_method, from_account_id, to_account_id
on public.transactions
for each row
execute function public.validate_payment_method_account();

-- Validar que si la transacción impactó saldo, solo dejar editar campos blandos
create function public.validate_transaction_settled_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if old.status in ('collected', 'paid', 'completed', 'cancelled') then
        if (
            new.amount,
            new.from_account_id,
            new.to_account_id,
            new.payment_method,
            new.occurred_at
        ) is distinct from (
            old.amount,
            old.from_account_id,
            old.to_account_id,
            old.payment_method,
            old.occurred_at
        ) then
            raise exception 'transactions_settled_fields_immutable'
                using errcode = '23514';
        end if;
    end if;

    return new;
end;
$$;

create trigger validate_transaction_settled_fields
before update of amount, from_account_id, to_account_id, payment_method, occurred_at
on public.transactions
for each row
execute function public.validate_transaction_settled_fields();

-- Helpers de saldo. p_exclude_transaction_id evita doble conteo de la fila actual.
create function public.get_income_account_balance(
    p_account_id uuid,
    p_exclude_transaction_id uuid default null
)
returns numeric(14, 2)
language plpgsql
set search_path = ''
as $$
declare
    v_balance numeric(14, 2);
begin
    select coalesce(sum(t.amount), 0)
    into v_balance
    from public.transactions t
    where t.to_account_id = p_account_id
    and t.type = 'income'
    and t.status = 'collected'
    and (
        p_exclude_transaction_id is null
        or t.id <> p_exclude_transaction_id
    );

    return v_balance;
end;
$$;

create function public.get_expense_account_balance(
    p_account_id uuid,
    p_exclude_transaction_id uuid default null
)
returns numeric(14, 2)
language plpgsql
set search_path = ''
as $$
declare
    v_balance numeric(14, 2);
begin
    select coalesce(sum(t.amount), 0)
    into v_balance
    from public.transactions t
    where t.from_account_id = p_account_id
    and t.type = 'expense'
    and t.status = 'paid'
    and (
        p_exclude_transaction_id is null
        or t.id <> p_exclude_transaction_id
    );

    return v_balance;
end;
$$;

create function public.get_transfer_account_balance(
    p_account_id uuid,
    p_exclude_transaction_id uuid default null
)
returns table (
    from_balance numeric(14, 2),
    to_balance numeric(14, 2)
)
language plpgsql
set search_path = ''
as $$
declare
    v_from_balance numeric(14, 2);
    v_to_balance numeric(14, 2);
begin
    select coalesce(sum(t.amount), 0)
    into v_from_balance
    from public.transactions t
    where t.from_account_id = p_account_id
    and t.type = 'transfer'
    and t.status = 'completed'
    and (
        p_exclude_transaction_id is null
        or t.id <> p_exclude_transaction_id
    );

    select coalesce(sum(t.amount), 0)
    into v_to_balance
    from public.transactions t
    where t.to_account_id = p_account_id
    and t.type = 'transfer'
    and t.status = 'completed'
    and (
        p_exclude_transaction_id is null
        or t.id <> p_exclude_transaction_id
    );

    return query
    select
        v_from_balance,
        v_to_balance;
end;
$$;

-- Cash no negativo solo al liquidar salidas (expense paid / transfer completed).
-- SECURITY DEFINER: necesita ejecutar helpers de saldo revocados al cliente.
create function public.validate_transaction_cash_non_negative()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_opening_balance numeric(14, 2);
    v_total_incomes numeric(14, 2);
    v_total_expenses numeric(14, 2);
    v_transfers_sent numeric(14, 2);
    v_transfers_received numeric(14, 2);
    v_balance numeric(14, 2);
begin
    -- pending/cancelled/collected no restan de cash aquí.
    if not (
        (new.type = 'expense' and new.status = 'paid')
        or (new.type = 'transfer' and new.status = 'completed')
    ) then
        return new;
    end if;

    if new.from_account_id is null then
        return new;
    end if;

    select a.opening_balance
    into v_opening_balance
    from public.financial_accounts a
    where a.id = new.from_account_id
    and a.type = 'cash';

    -- No es cuenta cash (u origen inválido): no aplica la regla.
    if v_opening_balance is null then
        return new;
    end if;

    v_total_incomes := public.get_income_account_balance(
        new.from_account_id,
        new.id
    );
    v_total_expenses := public.get_expense_account_balance(
        new.from_account_id,
        new.id
    );

    select t.from_balance, t.to_balance
    into v_transfers_sent, v_transfers_received
    from public.get_transfer_account_balance(
        new.from_account_id,
        new.id
    ) as t;

    -- Saldo actual sin esta fila; debe alcanzar el monto a liquidar.
    v_balance :=
        v_opening_balance
        + v_total_incomes
        - v_total_expenses
        - v_transfers_sent
        + v_transfers_received;

    if v_balance < new.amount then
        raise exception 'transactions_cash_non_negative'
            using errcode = '23514';
    end if;

    return new;
end;
$$;

create trigger validate_transaction_cash_non_negative
before insert or update
on public.transactions
for each row
execute function public.validate_transaction_cash_non_negative();

revoke all on function public.validate_transaction_status_transition()
    from public, anon, authenticated;
revoke all on function public.validate_transaction_category_type()
    from public, anon, authenticated;
revoke all on function public.validate_transaction_contact_type()
    from public, anon, authenticated;
revoke all on function public.validate_payment_method_account()
    from public, anon, authenticated;
revoke all on function public.validate_transaction_settled_fields()
    from public, anon, authenticated;
revoke all on function public.get_income_account_balance(uuid, uuid)
    from public, anon, authenticated;
revoke all on function public.get_expense_account_balance(uuid, uuid)
    from public, anon, authenticated;
revoke all on function public.get_transfer_account_balance(uuid, uuid)
    from public, anon, authenticated;
revoke all on function public.validate_transaction_cash_non_negative()
    from public, anon, authenticated;

commit;
