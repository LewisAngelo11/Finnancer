"use client";

import {
    ArrowRight,
    ArrowRightLeft,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    MoreHorizontal,
    Plus,
    Search,
} from "lucide-react";

import { Select } from "../ui/select";

const stats = [
    {
        label: "Total movilizado este mes",
        value: "$198,400",
        note: "Entre cuentas propias",
        icon: ArrowRightLeft,
    },
    {
        label: "Transferencias completadas",
        value: "3",
        note: "Confirmadas este mes",
        icon: CheckCircle2,
    },
    {
        label: "Por confirmar",
        value: "2",
        note: "Requieren seguimiento",
        icon: Clock,
    },
];

type Transferencia = {
    fecha: string;
    concepto: string;
    cuentaOrigen: string;
    cuentaDestino: string;
    estado: "Completado" | "Pendiente";
    monto: string;
};

const transferencias: Transferencia[] = [
    {
        fecha: "10 sep, 2026",
        concepto: "Traspaso a cuenta operativa",
        cuentaOrigen: "Banco principal",
        cuentaDestino: "Cuenta operativa",
        estado: "Completado",
        monto: "$5,400.00",
    },
    {
        fecha: "08 sep, 2026",
        concepto: "Reposición de caja chica",
        cuentaOrigen: "Banco principal",
        cuentaDestino: "Caja chica",
        estado: "Completado",
        monto: "$2,800.00",
    },
    {
        fecha: "05 sep, 2026",
        concepto: "Pago de tarjeta empresarial",
        cuentaOrigen: "Banco principal",
        cuentaDestino: "Tarjeta empresarial",
        estado: "Completado",
        monto: "$1,250.00",
    },
    {
        fecha: "02 sep, 2026",
        concepto: "Reserva para impuestos",
        cuentaOrigen: "Banco principal",
        cuentaDestino: "Cuenta de impuestos",
        estado: "Completado",
        monto: "$50,000.00",
    },
    {
        fecha: "28 ago, 2026",
        concepto: "Fondeo de nómina",
        cuentaOrigen: "Banco principal",
        cuentaDestino: "Cuenta de nómina",
        estado: "Pendiente",
        monto: "$90,000.00",
    },
];

const CUENTAS = [
    "Banco principal",
    "Cuenta operativa",
    "Caja chica",
    "Tarjeta empresarial",
    "Cuenta de impuestos",
    "Cuenta de nómina",
];

function EstadoBadge({ estado }: { estado: Transferencia["estado"] }) {
    const completado = estado === "Completado";
    const Icon = completado ? CheckCircle2 : Clock;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                completado
                    ? "bg-primary/10 text-primary ring-1 ring-primary/25"
                    : "bg-overlay-strong text-muted-foreground"
            }`}
        >
            <Icon className="h-3 w-3" />
            {estado}
        </span>
    );
}

function CuentaCell({
    nombre,
    variant,
}: {
    nombre: string;
    variant: "origen" | "destino";
}) {
    return (
        <span className="inline-flex items-center gap-2 text-muted-foreground">
            <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                    variant === "origen"
                        ? "border border-muted-foreground/70"
                        : "bg-primary"
                }`}
            />
            {nombre}
        </span>
    );
}

function FilterSelect({
    placeholder,
    options,
}: {
    placeholder: string;
    options: string[];
}) {
    return (
        <Select
            label={placeholder}
            compact
            options={[
                { value: "", label: placeholder },
                ...options.map((option) => ({ value: option, label: option })),
            ]}
        />
    );
}

export function TransferView({
    onNewTransfer,
}: {
    onNewTransfer?: () => void;
}) {
    return (
        <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-sm font-medium uppercase tracking-wider text-subtle">
                        Transacciones
                    </p>
                    <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
                        Transferencias
                    </h1>
                    <p className="mt-1 text-sm text-subtle">
                        Registra y da seguimiento a las transferencias de tu espacio.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onNewTransfer}
                        className="btn-glow inline-flex items-center gap-2 rounded-full bg-button px-4 py-2 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
                    >
                        <Plus className="h-4 w-4" />
                        Nueva transferencia
                    </button>
                </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="rounded-2xl border border-border bg-overlay-soft p-5"
                    >
                        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <stat.icon className="h-4 w-4 text-primary" />
                            {stat.label}
                        </p>
                        <p className="mt-2 font-display text-2xl font-bold tracking-tight">
                            {stat.value}
                        </p>
                        <p className="mt-1 text-xs font-medium text-subtle">{stat.note}</p>
                    </div>
                ))}
            </div>

            <div className="mt-6 min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm sm:max-w-xs">
                        <Search className="h-4 w-4 text-faint" />
                        <input
                            placeholder="Buscar por concepto…"
                            className="w-full bg-transparent outline-none placeholder:text-faint"
                        />
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                        <FilterSelect placeholder="Todas las cuentas" options={CUENTAS} />
                    </div>
                </div>

                <div className="max-w-full overflow-x-auto">
                    <table className="w-full min-w-180 text-left text-sm">
                        <thead>
                            <tr className="border-t border-border text-xs font-medium uppercase tracking-wide text-faint">
                                <th className="px-5 py-3 font-medium">Fecha</th>
                                <th className="px-5 py-3 font-medium">Concepto</th>
                                <th className="px-5 py-3 font-medium">Movimiento</th>
                                <th className="px-5 py-3 font-medium">Estado</th>
                                <th className="px-5 py-3 text-right font-medium">Monto</th>
                                <th className="w-12 px-3 py-3">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {transferencias.map((transferencia) => (
                                <tr
                                    key={transferencia.concepto}
                                    className="transition-colors hover:bg-overlay-soft"
                                >
                                    <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                                        {transferencia.fecha}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                                                <ArrowRightLeft className="h-4 w-4" />
                                            </span>
                                            <span className="font-medium text-foreground">
                                                {transferencia.concepto}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="inline-flex min-w-0 items-center gap-2">
                                            <CuentaCell
                                                nombre={transferencia.cuentaOrigen}
                                                variant="origen"
                                            />
                                            <ArrowRight
                                                className="h-3.5 w-3.5 shrink-0 text-faint"
                                                aria-hidden
                                            />
                                            <CuentaCell
                                                nombre={transferencia.cuentaDestino}
                                                variant="destino"
                                            />
                                        </div>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5">
                                        <EstadoBadge estado={transferencia.estado} />
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums">
                                        {transferencia.monto}
                                    </td>
                                    <td className="px-3 py-3.5">
                                        <button
                                            type="button"
                                            aria-label={`Acciones de ${transferencia.concepto}`}
                                            className="grid h-8 w-8 place-items-center rounded-lg text-faint transition-colors hover:bg-overlay hover:text-foreground"
                                        >
                                            <MoreHorizontal className="h-4 w-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-muted-foreground">
                        Mostrando 1–5 de 5 transferencias
                    </p>
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            disabled
                            aria-label="Página anterior"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-overlay-strong text-sm font-medium">
                            1
                        </span>
                        <button
                            type="button"
                            disabled
                            aria-label="Página siguiente"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}