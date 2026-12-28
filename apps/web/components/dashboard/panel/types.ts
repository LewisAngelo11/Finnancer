import type { LucideIcon } from "lucide-react";

/** Identificadores de KPIs disponibles en el panel. */
export type KpiId =
  | "month_income"
  | "month_expense"
  | "month_net_flow";

/** Identificadores de widgets disponibles en el panel. */
export type WidgetId = "total_balance" | "cash_flow" | "expenses_by_category";

export type KpiDefinition = {
  id: KpiId;
  label: string;
  note: string;
  noteValue?: number;
  icon: LucideIcon;
  iconClassName?: string;
};

export type KpiValue = {
  amount: number;
  currency: string;
};

export type CashFlowPoint = {
  month: string;
  income: number;
  expense: number;
};

export type AccountsBalance = {
  id: string;
  name: string;
  amount: number;
};

export type TotalBalanceData = {
  total: number;
  currency: string;
  accounts: AccountsBalance[];
}

export type NetFlowData = {
  expense: number;
  income: number;
}

export type ExpenseCategorySlice = {
  id: string;
  name: string;
  amount: number;
  percent: number;
  color: string;
};

export type ExpensesByCategoryData = {
  total: number;
  currency: string;
  periodLabel: string;
  slices: ExpenseCategorySlice[];
};
