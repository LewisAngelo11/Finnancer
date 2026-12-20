"use client";

import { TransactionView } from "@/lib/services/accounts";
import { ChevronDown } from "lucide-react";
import { useId } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type BalanceEvolutionProp = {
  accountId: string;
  openingBalance: number;
  openingBalanceDate: string;
  currentBalance: number;
  currency: string;
  accountTransactions: TransactionView[];
}

const axisTick = { fill: "var(--subtle)", fontSize: 11 };

function formatAxisAmount(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return "";

  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatTooltipAmount(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return "";

  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  }).format(amount);
}

function buildBalanceSeries({
  accountId,
  openingBalance,
  openingBalanceDate,
  accountTransactions,
}: {
  accountId: string;
  openingBalance: number;
  openingBalanceDate: string;
  accountTransactions: TransactionView[];
}) {
  const formatLabel = (iso: string) =>
    new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" }).format(
      new Date(iso.includes("T") ? iso : `${iso}T00:00:00`)
    );

  const points = [
    { date: formatLabel(openingBalanceDate), balance: openingBalance },
  ];

  let running = openingBalance;

  // ya vienen ordenados ASC desde el padre; si no, copia y ordena
  for (const tx of accountTransactions) {
    const isInflow =
      (tx.type === "income" && tx.status === "collected") ||
      (tx.type === "transfer" &&
        tx.to_account_id === accountId &&
        tx.status === "completed");

    const isOutflow =
      (tx.type === "expense" && tx.status === "paid") ||
      (tx.type === "transfer" &&
        tx.from_account_id === accountId &&
        tx.status === "completed");

    if (!isInflow && !isOutflow) continue;

    running += isInflow ? tx.amount : -tx.amount;
    points.push({ date: formatLabel(tx.occurred_at), balance: running });
  }

  return points;
}

export function BalanceEvolutionChart({ accountId, openingBalance, openingBalanceDate, currentBalance, currency, accountTransactions }: BalanceEvolutionProp) {
  const gradientId = useId().replace(/:/g, "");

  const series = buildBalanceSeries({
    accountId,
    openingBalance,
    openingBalanceDate,
    accountTransactions,
  });

  return (
    <section className="flex h-full flex-col rounded-2xl border border-border bg-surface p-3 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Evolución del saldo</h2>
        <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
          Últimos 30 días
          <ChevronDown className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="mt-4 min-h-52 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
            <XAxis
              dataKey="date"
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={16}
              dy={8}
            />
            <YAxis
              domain={["auto", "auto"]}
              tickCount={4}
              allowDecimals={false}
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatAxisAmount}
              width="auto"
            />
            <Tooltip
              cursor={{ stroke: "var(--border)" }}
              formatter={(value) => [formatTooltipAmount(value), "Saldo"]}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 12,
                fontSize: 12,
                color: "var(--foreground)",
              }}
            />
            <Area
              type="monotone"
              dataKey="balance"
              stroke="var(--primary)"
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 4, fill: "var(--primary)", stroke: "var(--surface)", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
