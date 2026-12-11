/** Datos de ejemplo del panel en la landing (espejo visual del dashboard real). */

export const previewUserName = "Laura";
export const previewSpaceName = "Mis finanzas";

export const navItems = [
  { label: "Panel", active: true },
  { label: "Transacciones", group: true },
  { label: "Compromisos", group: true },
  { label: "Facturación" },
  { label: "Cuentas", group: true },
  { label: "Contactos" },
  { label: "Contabilidad", group: true },
  { label: "Reportes" },
] as const;

export const kpis = [
  {
    id: "month_income",
    label: "Ingresos",
    value: "$18,500",
    note: "Este mes",
    icon: "income" as const,
  },
  {
    id: "month_expense",
    label: "Gastos",
    value: "$12,240",
    note: "Este mes",
    icon: "expense" as const,
  },
] as const;

export const cashFlowPeriodLabel = "6 meses";

export const cashFlow = [
  { month: "Jul", income: 16200, expense: 9800 },
  { month: "Ago", income: 14800, expense: 11200 },
  { month: "Sep", income: 17500, expense: 10400 },
  { month: "Oct", income: 15900, expense: 12100 },
  { month: "Nov", income: 19200, expense: 13500 },
  { month: "Dic", income: 18500, expense: 12240 },
] as const;

export const cashFlowMax = Math.max(
  ...cashFlow.flatMap((point) => [point.income, point.expense])
);

export const expensesByCategory = {
  total: "$12,240",
  periodLabel: "Mes",
  slices: [
    { id: "food", name: "Alimentación", percent: 35, color: "var(--primary)" },
    { id: "housing", name: "Vivienda", percent: 25, color: "var(--foreground)" },
    { id: "transport", name: "Transporte", percent: 18, color: "var(--subtle)" },
    { id: "services", name: "Servicios", percent: 12, color: "#a1a1aa" },
    { id: "other", name: "Otros", percent: 10, color: "#d4d4d8" },
  ],
} as const;

export const expensesDonutGradient = (() => {
  let cursor = 0;
  const stops = expensesByCategory.slices.map((slice) => {
    const start = cursor;
    const end = cursor + (slice.percent / 100) * 360;
    cursor = end;
    return `${slice.color} ${start}deg ${end}deg`;
  });
  return `conic-gradient(${stops.join(", ")})`;
})();
