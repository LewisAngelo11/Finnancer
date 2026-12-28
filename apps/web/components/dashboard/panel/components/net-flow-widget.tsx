import { ArrowLeftRight } from "lucide-react";
import type { NetFlowData } from "../types";

type WidgetCardProps = {
    data: NetFlowData
};

function formatWidgetAmount(amount: number, FactionDigits?: number) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        maximumFractionDigits: FactionDigits,
    }).format(amount);
}

export function NetFlowWidget({ data }: WidgetCardProps) {
    const flujoNeto = data.income - data.expense;
    const flujoNetoPorcentaje = ((data.income - data.expense) / data.income) * 100;
    const egresosPorcentaje = (data.expense / data.income) * 100;

    const totalBars = 45;
    const barrasEgresos = Math.round(totalBars * (egresosPorcentaje / 100));
    const barrasDisponibles = totalBars - barrasEgresos;

    return (
        <section className="rounded-2xl h-full flex flex-col justify-between border border-border bg-surface p-4 sm:p-5">
            <div className="w-full flex justify-between">
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ArrowLeftRight className="h-4 w-4 text-primary"/>
                    Flujo neto
                </p>
            </div>

            <div className="flex items-center justify-start gap-3">
                <p className="font-display text-2xl lg:text-4xl font-bold tracking-tight">
                    {flujoNeto >= 0 ? "+" : "-"}{formatWidgetAmount(flujoNeto, 0)}
                </p>
                <div className="py-1 px-2 bg-primary/40 rounded-full text-xs font-semibold">
                    {flujoNetoPorcentaje.toFixed(1)}%
                </div>
            </div>

            <div className="mt-2 flex h-7 w-full items-center gap-1 overflow-hidden">
                {Array.from({ length: totalBars }).map((_, index) => (
                    <div
                        key={index}
                        className={`h-full min-w-1 flex-1 rounded-full ${
                            index < barrasEgresos ? "bg-muted-foreground" : "bg-primary/80"
                        }`}
                    />
                ))}
            </div>

            <div className="mt-2 w-full flex justify-between">
                <div className="flex items-center gap-2 text-sm">
                    <span className="h-3 w-3 bg-muted-foreground rounded-full"/>
                    Gastos<span className="font-semibold">{egresosPorcentaje.toFixed(1) ?? 0}%</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                    <span className="h-3 w-3 bg-primary/80 rounded-full"/>
                    Disponible<span className="font-semibold">{flujoNetoPorcentaje.toFixed(1) ?? 0}%</span>
                </div>
            </div>

            <hr className="mt-2 border-0 h-px bg-border"/>
            <p className="text-sm">De cada $100 que ingresaron, te quedaron <strong>{formatWidgetAmount(flujoNetoPorcentaje, 2)}</strong>.</p>
        </section>
    );
}