"use client";

import {
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  type PieSectorShapeProps,
} from "recharts";

import type { ExpensesByCategoryData } from "../types";

type ExpensesByCategoryWidgetProps = {
  data: ExpensesByCategoryData;
};

function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function CategorySlice(props: PieSectorShapeProps) {
  const fill =
    typeof props.payload?.color === "string" ? props.payload.color : props.fill;

  return <Sector {...props} fill={fill} />;
}

export function ExpensesByCategoryWidget({ data }: ExpensesByCategoryWidgetProps) {
  return (
    <section className="flex h-full flex-col rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Gastos por categoría</h2>
        <span className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {data.periodLabel}
        </span>
      </div>

      <div className="relative mx-auto mt-4 h-52 w-full max-w-55">
        <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center text-center">
          <p className="text-xs text-subtle">Total de gastos</p>
          <p className="mt-0.5 font-display text-xl font-bold tracking-tight">
            {formatMoney(data.total, data.currency)}
          </p>
        </div>

        <div className="relative z-10 h-full w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.slices}
                dataKey="amount"
                nameKey="name"
                innerRadius="68%"
                outerRadius="92%"
                paddingAngle={2}
                stroke="none"
                shape={CategorySlice}
              />
              <Tooltip
                wrapperStyle={{ zIndex: 20, outline: "none" }}
                formatter={(value, _name, item) => {
                  const percent =
                    typeof item?.payload?.percent === "number"
                      ? ` (${item.payload.percent}%)`
                      : "";
                  return [
                    `${formatMoney(Number(value), data.currency)}${percent}`,
                    item?.payload?.name ?? "Categoría",
                  ];
                }}
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  fontSize: 12,
                  color: "var(--foreground)",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <ul className="mt-5 space-y-2.5">
        {data.slices.map((slice) => (
          <li
            key={slice.id}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: slice.color }}
                aria-hidden
              />
              <span className="truncate">{slice.name}</span>
            </span>
            <span className="shrink-0 font-medium text-foreground">
              {slice.percent}%
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
