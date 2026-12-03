/** Datos de ejemplo del panel (mismos valores que el dashboard real). */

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
  { label: "Ingresos", value: "€28.4k", delta: "+12.4%", positive: true },
  { label: "Gastos", value: "€12.9k", delta: "+3.1%", positive: false },
] as const;

const CHART_MAX_K = 30;

const monthly = [
  { month: "Ene", ratio: 0.38 },
  { month: "Feb", ratio: 0.52 },
  { month: "Mar", ratio: 0.44 },
  { month: "Abr", ratio: 0.66 },
  { month: "May", ratio: 0.58 },
  { month: "Jun", ratio: 0.82 },
  { month: "Jul", ratio: 0.9 },
  { month: "Ago", ratio: 0.74 },
  { month: "Sep", ratio: 0.96 },
];

export const cashFlow = monthly.map((item, index) => ({
  ...item,
  value: `€${(item.ratio * CHART_MAX_K).toFixed(1)}k`,
  current: index === monthly.length - 1,
}));
