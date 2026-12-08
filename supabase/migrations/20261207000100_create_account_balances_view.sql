begin;

-- Vista para los balances de las cuentas
create or replace view public.account_balances
with (security_invoker = true)
as
with inflows as (
    select
        t.to_account_id as account_id,
        sum(t.amount) as total
    from public.transactions t
    inner join public.financial_accounts a
        on a.id = t.to_account_id
        and a.financial_space_id = t.financial_space_id
    where t.status in ('collected', 'completed')
        and t.occurred_at >= (
        a.opening_balance_date::timestamp
        at time zone 'America/Mazatlan'
        )
        and t.occurred_at <= now()
    group by t.to_account_id
),
outflows as (
    select
        t.from_account_id as account_id,
        sum(t.amount) as total
    from public.transactions t
    inner join public.financial_accounts a
        on a.id = t.from_account_id
        and a.financial_space_id = t.financial_space_id
    where t.status in ('paid', 'completed')
        and t.occurred_at >= (
        a.opening_balance_date::timestamp
        at time zone 'America/Mazatlan'
        )
        and t.occurred_at <= now()
    group by t.from_account_id
)
select
    a.id as account_id,
    coalesce(i.total, 0) as total_inflows,
    coalesce(o.total, 0) as total_outflows,
    coalesce(i.total, 0) - coalesce(o.total, 0) as net_flow,
    a.financial_space_id,
    a.opening_balance,
    a.opening_balance_date,
    a.currency,
    a.archived_at,
    a.opening_balance
        + coalesce(i.total, 0)
        - coalesce(o.total, 0) as current_balance,
    a.name,
    a.institution,
    a.type,
    a.last_four,
    a.created_at
from public.financial_accounts a
left join inflows i on i.account_id = a.id
left join outflows o on o.account_id = a.id;

-- Permisos para el uso de la vista, se revoka a todos primero
revoke all on public.account_balances
from public, anon, authenticated;

-- Se otorga acceso a ella únicamente los usuarios autenticados
grant select on public.account_balances
to authenticated;

comment on view public.account_balances is
    'Vista de saldos financieros calculados a partir del saldo inicial y los movimientos liquidados de cada cuenta.';

comment on column public.account_balances.total_inflows is
    'Total de ingresos cobrados y transferencias recibidas desde la fecha de apertura.';

comment on column public.account_balances.total_outflows is
    'Total de gastos pagados y transferencias enviadas desde la fecha de apertura.';

comment on column public.account_balances.net_flow is
    'Diferencia entre las entradas y salidas acumuladas.';

comment on column public.account_balances.current_balance is
    'Saldo inicial más las entradas menos las salidas acumuladas.';

commit;