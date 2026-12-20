"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { CashFlowPoint } from "../types";

type CashFlowWidgetProps = {
  data: CashFlowPoint[];
  periodLabel: string;
  currency?: string;
};

const axisTick = { fill: "var(--subtle)", fontSize: 11 };
const INCOME_COLOR = "var(--primary)";
const EXPENSE_COLOR = "#71717a";

function formatAxisAmount(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return "";

  if (Math.abs(amount) >= 1000) {
    return `${Math.round(amount / 1000)}k`;
  }

  return String(amount);
}

function formatTooltipAmount(value: unknown, currency: string) {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return "";

  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function CashFlowWidget({
  data,
  periodLabel,
  currency = "MXN",
}: CashFlowWidgetProps) {
  return (
    <section className="flex h-full flex-col rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Flujo de efectivo</h2>
        <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {periodLabel}
        </span>
      </div>

      <div className="mt-4 min-h-64 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            barGap={6}
            barCategoryGap="35%"
          >
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
            <XAxis
              dataKey="month"
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              dy={8}
            />
            <YAxis
              tick={axisTick}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatAxisAmount}
              width={40}
            />
            <Tooltip
              cursor={{ fill: "var(--overlay)" }}
              formatter={(value, name) => [
                formatTooltipAmount(value, currency),
                name === "income" ? "Ingresos" : "Gastos",
              ]}
              labelFormatter={(label) => String(label)}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 12,
                fontSize: 12,
                color: "var(--foreground)",
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={32}
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span className="text-xs text-muted-foreground">
                  {value === "income" ? "Ingresos" : "Gastos"}
                </span>
              )}
            />
            <Bar
              dataKey="income"
              name="income"
              fill={INCOME_COLOR}
              radius={[6, 6, 0, 0]}
              maxBarSize={28}
            />
            <Bar
              dataKey="expense"
              name="expense"
              fill={EXPENSE_COLOR}
              radius={[6, 6, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
