import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  Wallet,
} from "lucide-react";

import type {
  CashFlowPoint,
  ExpensesByCategoryData,
  KpiDefinition,
  KpiId,
  KpiValue,
  WidgetId,
  TotalBalanceData,
  NetFlowData
} from "./types";

/** Catálogo de KPIs. Agregar aquí nuevos indicadores futuros. */
export const KPI_CATALOG: Record<KpiId, KpiDefinition> = {
  month_income: {
    id: "month_income",
    label: "Ingresos",
    note: "Por cobrar",
    noteValue: 3200,
    icon: ArrowUpRight,
  },
  month_expense: {
    id: "month_expense",
    label: "Gastos",
    note: "Por pagar",
    noteValue: 1860,
    icon: ArrowDownRight,
    iconClassName: "text-red-400",
  },
  month_net_flow: {
    id: "month_net_flow",
    label: "Flujo neto",
    note: "Este mes",
    icon: ArrowLeftRight,
  },
};

/** Orden predeterminado de KPIs visibles. */
export const DEFAULT_KPI_IDS: KpiId[] = [
  "month_income",
  "month_expense",
  "month_net_flow",
];

/** Orden predeterminado de widgets visibles. */
export const DEFAULT_WIDGET_IDS: WidgetId[] = [
  "cash_flow",
  "expenses_by_category",
];

/** Valores ficticios de KPIs. Sustituir por datos reales más adelante. */
export const MOCK_KPI_VALUES: Record<KpiId, KpiValue> = {
  month_income: { amount: 18500, currency: "MXN" },
  month_expense: { amount: 12240, currency: "MXN" },
  month_net_flow: { amount: 6260, currency: "MXN" },
};

export const MOCK_TOTAL_BALANCE: TotalBalanceData = {
  total: 24850,
  currency: "MXN",
  accounts: [
    { id: "1", name: "BBVA", amount: 14500 },
    { id: "2", name: "Nu", amount: 7850 },
    { id: "3", name: "Efectivo", amount: 2500 },
  ]
};

export const MOCK_NET_FLOW: NetFlowData = {
  total: 6260,
  totalPast: 4200,
  expense: 3000,
  income: 9260
};

/** Serie ficticia de flujo de efectivo (últimos 6 meses). */
export const MOCK_CASH_FLOW: CashFlowPoint[] = [
  { month: "Jul", income: 16200, expense: 9800 },
  { month: "Ago", income: 14800, expense: 11200 },
  { month: "Sep", income: 17500, expense: 10400 },
  { month: "Oct", income: 15900, expense: 12100 },
  { month: "Nov", income: 19200, expense: 13500 },
  { month: "Dic", income: 18500, expense: 12240 },
];

export const MOCK_CASH_FLOW_PERIOD_LABEL = "6 meses";

/** Distribución ficticia de gastos por categoría (mes actual). */
export const MOCK_EXPENSES_BY_CATEGORY: ExpensesByCategoryData = {
  total: 12240,
  currency: "MXN",
  periodLabel: "Este mes",
  slices: [
    {
      id: "food",
      name: "Alimentación",
      amount: 4284,
      percent: 35,
      color: "var(--primary)",
    },
    {
      id: "housing",
      name: "Vivienda",
      amount: 3060,
      percent: 25,
      color: "var(--foreground)",
    },
    {
      id: "transport",
      name: "Transporte",
      amount: 2203,
      percent: 18,
      color: "var(--subtle)",
    },
    {
      id: "services",
      name: "Servicios",
      amount: 1469,
      percent: 12,
      color: "#a1a1aa",
    },
    {
      id: "other",
      name: "Otros",
      amount: 1224,
      percent: 10,
      color: "#d4d4d8",
    },
  ],
};
