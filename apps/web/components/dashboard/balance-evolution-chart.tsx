"use client";

import { ChevronDown } from "lucide-react";
import { useId } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const previewSeries = [
  { date: "20 sep", balance: 1280 },
  { date: "23 sep", balance: 1410 },
  { date: "27 sep", balance: 1360 },
  { date: "30 sep", balance: 1540 },
  { date: "4 oct", balance: 1680 },
  { date: "7 oct", balance: 1590 },
  { date: "11 oct", balance: 1820 },
  { date: "14 oct", balance: 2050 },
  { date: "18 oct", balance: 2340 },
];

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

export function BalanceEvolutionChart() {
  const gradientId = useId().replace(/:/g, "");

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
          <AreaChart data={previewSeries} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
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
              interval={1}
              dy={8}
            />
            <YAxis
              domain={[0, 3000]}
              ticks={[0, 1000, 2000, 3000]}
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatAxisAmount}
              width={64}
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
