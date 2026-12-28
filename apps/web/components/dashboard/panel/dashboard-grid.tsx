"use client";

import { useState } from "react";
import { Responsive, useContainerWidth, type ResponsiveLayouts, type Layout } from "react-grid-layout";

import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";

import { KpiCard } from "./components/kpi-card";
import { CashFlowWidget } from "./components/cash-flow-widget";
import { ExpensesByCategoryWidget } from "./components/expenses-by-category-widget";
import { TotalBalanceWidget } from "./components/total-balance-widget";

import {
    DEFAULT_KPI_IDS,
    DEFAULT_WIDGET_IDS,
    KPI_CATALOG,
    MOCK_CASH_FLOW,
    MOCK_TOTAL_BALANCE,
    MOCK_NET_FLOW,
    MOCK_CASH_FLOW_PERIOD_LABEL,
    MOCK_EXPENSES_BY_CATEGORY,
    MOCK_KPI_VALUES,
} from "./mock-data";

import type { WidgetId } from "./types";
import { NetFlowWidget } from "./components/net-flow-widget";


const layouts: ResponsiveLayouts = {
    // Desktop: 12 columnas
    lg: [
        { i: "total_balance", x: 0, y: 0, w: 4, h: 2 },
        { i: `kpi_${DEFAULT_KPI_IDS[0]}`, x: 4, y: 0, w: 3, h: 1 },
        { i: `kpi_${DEFAULT_KPI_IDS[1]}`, x: 4, y: 2, w: 3, h: 1 },
        { i: "net_flow", x: 7, y: 0, w: 5, h: 2 },
        { i: "cash_flow", x: 0, y: 5, w: 7, h: 3 },
        { i: "expenses_by_category", x: 7, y: 5, w: 5, h: 3 },
    ],

    // Tablet: 8 columnas
    md: [
        { i: "total_balance", x: 0, y: 0, w: 4, h: 2 },
        { i: `kpi_${DEFAULT_KPI_IDS[0]}`, x: 4, y: 0, w: 4, h: 1 },
        { i: `kpi_${DEFAULT_KPI_IDS[1]}`, x: 4, y: 2, w: 4, h: 1 },
        { i: "net_flow", x: 0, y: 4, w: 8, h: 2 },
        { i: "cash_flow", x: 0, y: 8, w: 8, h: 3 },
        { i: "expenses_by_category", x: 0, y: 15, w: 8, h: 3 },
    ],

    // Móvil grande: 4 columnas
    sm: [
        { i: "total_balance", x: 0, y: 0, w: 4, h: 2 },
        { i: `kpi_${DEFAULT_KPI_IDS[0]}`, x: 0, y: 4, w: 2, h: 1 },
        { i: `kpi_${DEFAULT_KPI_IDS[1]}`, x: 2, y: 4, w: 2, h: 1 },
        { i: "net_flow", x: 0, y: 6, w: 4, h: 2 },
        { i: "cash_flow", x: 0, y: 10, w: 4, h: 3 },
        { i: "expenses_by_category", x: 0, y: 17, w: 4, h: 3 },
    ],

    // Móvil pequeño: 1 columna
    xs: [
        { i: "total_balance", x: 0, y: 0, w: 1, h: 2 },
        { i: `kpi_${DEFAULT_KPI_IDS[0]}`, x: 0, y: 5, w: 1, h: 1 },
        { i: `kpi_${DEFAULT_KPI_IDS[1]}`, x: 0, y: 7, w: 1, h: 1 },
        { i: "net_flow", x: 0, y: 9, w: 1, h: 2 },
        { i: "cash_flow", x: 0, y: 13, w: 1, h: 3 },
        { i: "expenses_by_category", x: 0, y: 20, w: 1, h: 3 },
    ],
};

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
        return (
            <ExpensesByCategoryWidget
                data={MOCK_EXPENSES_BY_CATEGORY}
            />
        );

        default:
        return null;
    }
}

export function DashboardGrid() {
    const { width, containerRef, mounted } = useContainerWidth();
    const [responsiveLayouts, setResponsiveLayouts] = useState<ResponsiveLayouts>(layouts);

    const miniKPI = DEFAULT_KPI_IDS.slice(0, 2);

    return (
        <div ref={containerRef} className="mt-6">
            {mounted && (
                <Responsive
                    width={width}
                    layouts={responsiveLayouts}
                    breakpoints={{
                        lg: 1100,
                        md: 850,
                        sm: 600,
                        xs: 0,
                    }}
                    cols={{
                        lg: 12,
                        md: 8,
                        sm: 4,
                        xs: 1,
                    }}
                    containerPadding={[0, 0]}
                    onLayoutChange={(_layout: Layout, allLayouts: ResponsiveLayouts) => {
                        setResponsiveLayouts(allLayouts);
                    }}
                    gridConfig={{
                        rowHeight: 60,
                        margin: [12, 12]
                    }}
                    dragConfig={{
                        enabled: true,
                        handle: ".dashboard-drag-handle",
                    }}
                    resizeConfig={{
                        enabled: false,
                        handles: ["se"],
                    }}
                >
                    {/* Balance total */}
                    <div key="total_balance" className="relative h-full">
                        <div className="dashboard-drag-handle absolute right-2 top-2 z-10 cursor-grab opacity-60">
                            ⠿
                        </div>

                        <TotalBalanceWidget data={MOCK_TOTAL_BALANCE} />
                    </div>

                    {/* KPIs */}
                    {miniKPI.map((kpiId) => {
                        const definition = KPI_CATALOG[kpiId];
                        const value = MOCK_KPI_VALUES[kpiId];

                        return (
                        <div
                            key={`kpi_${kpiId}`}
                            className="relative h-full"
                        >
                            <div className="dashboard-drag-handle absolute right-2 top-2 z-10 cursor-grab opacity-60">
                                ⠿
                            </div>

                            <KpiCard
                                label={definition.label}
                                note={definition.note}
                                noteValue={definition.noteValue}
                                icon={definition.icon}
                                iconClassName={definition.iconClassName}
                                amount={value.amount}
                                currency={value.currency}
                            />
                        </div>
                        );
                    })}

                    <div
                        key="net_flow"
                        className="relative h-full"
                    >
                        <div className="dashboard-drag-handle absolute right-2 top-2 z-10 cursor-grab opacity-60">
                            ⠿
                        </div>
                        <NetFlowWidget data={MOCK_NET_FLOW}/>
                    </div>

                    {/* Widgets */}
                    {DEFAULT_WIDGET_IDS.map((widgetId) => (
                        <div
                            key={widgetId}
                            className="relative h-full"
                        >
                        <div className="dashboard-drag-handle absolute right-2 top-2 z-10 cursor-grab opacity-60">
                            ⠿
                        </div>
                            {renderWidget(widgetId)}
                        </div>
                    ))}
                </Responsive>
            )}
        </div>
    );
}
