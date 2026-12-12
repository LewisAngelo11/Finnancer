import type { User } from "@/lib/user";
import { KpiCard } from "./components/kpi-card";
import { CashFlowWidget } from "./components/cash-flow-widget";
import { ExpensesByCategoryWidget } from "./components/expenses-by-category-widget";
import { CustomizePanelButton } from "./customize-panel-button";
import {
  DEFAULT_KPI_IDS,
  DEFAULT_WIDGET_IDS,
  KPI_CATALOG,
  MOCK_CASH_FLOW,
  MOCK_CASH_FLOW_PERIOD_LABEL,
  MOCK_EXPENSES_BY_CATEGORY,
  MOCK_KPI_VALUES,
} from "./mock-data";
import type { WidgetId } from "./types";

function renderWidget(widgetId: WidgetId) {
  switch (widgetId) {
    case "cash_flow":
      return (
        <CashFlowWidget
          data={MOCK_CASH_FLOW}
          periodLabel={MOCK_CASH_FLOW_PERIOD_LABEL}
        />
      );
    case "expenses_by_category":
      return <ExpensesByCategoryWidget data={MOCK_EXPENSES_BY_CATEGORY} />;
    default:
      return null;
  }
}

export function Overview({ user }: { user: User | null }) {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">
            Hola, {user?.name.split(" ")[0] ?? "Usuario"}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Resumen financiero
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <CustomizePanelButton />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {DEFAULT_KPI_IDS.map((kpiId) => {
          const definition = KPI_CATALOG[kpiId];
          const value = MOCK_KPI_VALUES[kpiId];

          return (
            <KpiCard
              key={definition.id}
              label={definition.label}
              note={definition.note}
              icon={definition.icon}
              iconClassName={definition.iconClassName}
              amount={value.amount}
              currency={value.currency}
            />
          );
        })}
      </div>

      <div className="mt-6 grid items-stretch gap-4 lg:grid-cols-[1.7fr_1fr]">
        {DEFAULT_WIDGET_IDS.map((widgetId) => (
          <div key={widgetId} className="min-h-80">
            {renderWidget(widgetId)}
          </div>
        ))}
      </div>
    </>
  );
}
