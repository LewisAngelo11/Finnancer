"use client";

import {
    Archive,
    ArrowRight,
    ArrowLeftRight,
    ArrowRightLeft,
    Bookmark,
    CalendarClock,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    Landmark,
    Wallet,
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2
} from "lucide-react";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { RowActionsMenu } from "../../row-actions-menu";

import { Select } from "../../../ui/select";
import { Skeleton } from "../../../ui/skeleton";
import { ApiError } from "@/lib/services/api";
import { listTransactions, transactionOf, type TransactionRecord } from "@/lib/services/transactions";
import {
    listFrequentTransactions,
    type FrequentTransactionRecord,
} from "@/lib/services/frequent-transactions";
import { formatDateTime } from "@/lib/utils/format-date";
import { FinancialAccount, listFinancialAccounts } from "@/lib/services/accounts";
import {
    modalOriginFromElement,
    type ModalOrigin,
} from "../../../auth-modal-shell";
import { RegisterFrequentTransactionModal } from "../register-frequent-transaction-modal";

const stats = [
    {
        label: "Capital transferido",
        value: "",
        note: "8 transferencias realizadas",
        icon: ArrowLeftRight,
        money: true,
    },
    {
        label: "Principal cuenta de origen",
        value: "",
        note: "$9,500 transferidos",
        icon: Landmark,
        money: false,
    },
    {
        label: "Principal cuenta de destino",
        value: "",
        note: "$7,000 recibidos",
        icon: Wallet,
        money: false,
    },
];

const ESTADO_LABEL: Record<TransactionRecord["status"], string> = {
    pending: "Pendiente",
    paid: "Pagado",
    collected: "Cobrado",
    completed: "Completada",
    cancelled: "Cancelada",
};

const CUENTAS = [
    "Banco principal",
    "Cuenta operativa",
    "Caja chica",
    "Tarjeta empresarial",
    "Cuenta de impuestos",
    "Cuenta de nómina",
];

function obtenerMontosTotales(tipoCuenta: string, transferenciasArray: TransactionRecord[]) {
    return transferenciasArray.reduce<Record<string, number>>(
        (acc, element) => {
            const key = tipoCuenta === "from_account" 
                ? element.from_account?.name
                : element.to_account?.name

            if (!key) return acc;

            if(acc[key]) {
                acc[key] += element.amount
            } else {
                acc[key] = element.amount
            }

            return acc;
        },
        {}
    );
}

function EstadoBadge({ estado }: { estado: TransactionRecord["status"] }) {
    const completado = estado === "completed";
    const Icon = completado ? CheckCircle2 : Clock;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ${
                completado
                    ? "bg-primary/10 text-primary ring-1 ring-primary/25"
                    : "bg-overlay-strong text-muted-foreground"
            }`}
        >
            <Icon className="h-3 w-3" />
            {ESTADO_LABEL[estado]}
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
        <span className="inline-flex items-center gap-2 text-[11px] text-muted-foreground">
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
    onValueChange,
}: {
    placeholder: string;
    options: FinancialAccount[];
    onValueChange?: (value: string) => void;
}) {
    return (
        <Select
            label={placeholder}
            compact
            options={[
                { value: "", label: placeholder },
                ...options.map((option) => ({ value: option.id, label: option.name })),
            ]}
            onValueChange={onValueChange}
        />
    );
}

type TransferListTab = "transacciones" | "frecuentes" | "programados";

const TRANSFER_LIST_TABS: {
    id: TransferListTab;
    label: string;
}[] = [
    { id: "transacciones", label: "Transacciones" },
    { id: "frecuentes", label: "Frecuentes" },
    { id: "programados", label: "Programados" },
];

function EmptyTransfers({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                <ArrowRightLeft className="h-6 w-6" />
            </span>
            <h3 className="mt-5 font-display text-xl font-semibold">No tienes transferencias registradas</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">
                Registra un movimiento entre tus cuentas para verlo aquí.
            </p>
            <button
                type="button"
                onClick={onAdd}
                className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover"
            >
                <Plus className="h-4 w-4" />
                Nueva transferencia
            </button>
        </div>
    );
}

function EmptyFrequentTransfers({ onAdd }: { onAdd?: () => void }) {
    return (
        <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Bookmark className="h-6 w-6" />
            </span>
            <h3 className="mt-5 font-display text-xl font-semibold">
                No tienes transferencias frecuentes
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">
                Guarda plantillas de transferencias habituales para registrarlas
                más rápido la próxima vez.
            </p>
            <button
                type="button"
                onClick={onAdd}
                disabled={!onAdd}
                className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
                <Plus className="h-4 w-4" />
                Agregar frecuente
            </button>
        </div>
    );
}

function EmptyScheduledTransfers() {
    return (
        <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                <CalendarClock className="h-6 w-6" />
            </span>
            <h3 className="mt-5 font-display text-xl font-semibold">
                No tienes transferencias programadas
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">
                Programa transferencias recurrentes para que Finnancer te avise
                o las registre según tu plan.
            </p>
        </div>
    );
}

function TransfersTableSkeleton() {
    return (
        <>
            {Array.from({ length: 5 }, (_, index) => (
                <tr key={index}>
                    <td className="px-5 py-3.5">
                        <Skeleton width={132} height={14} />
                    </td>
                    <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                            <Skeleton width={36} height={36} radius={12} />
                            <Skeleton width={160} height={14} />
                        </div>
                    </td>
                    <td className="px-5 py-3.5">
                        <Skeleton width={220} height={14} />
                    </td>
                    <td className="px-5 py-3.5">
                        <Skeleton width={96} height={24} radius={999} />
                    </td>
                    <td className="px-5 py-3.5">
                        <div className="flex justify-end">
                            <Skeleton width={72} height={14} />
                        </div>
                    </td>
                    <td className="px-3 py-3.5">
                        <Skeleton width={32} height={32} radius={8} />
                    </td>
                </tr>
            ))}
        </>
    );
}

function FrequentsTableSkeleton() {
    return (
        <>
            {Array.from({ length: 5 }, (_, index) => (
                <tr key={index}>
                    <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                            <Skeleton width={36} height={36} radius={12} />
                            <Skeleton width={148} height={14} />
                        </div>
                    </td>
                    <td className="px-5 py-3.5">
                        <Skeleton width={132} height={14} />
                    </td>
                    <td className="px-5 py-3.5">
                        <Skeleton width={160} height={14} />
                    </td>
                    <td className="px-5 py-3.5">
                        <Skeleton width={84} height={24} radius={999} />
                    </td>
                    <td className="px-3 py-3.5">
                        <Skeleton width={32} height={32} radius={8} />
                    </td>
                </tr>
            ))}
        </>
    );
}

export function TransferView({
    onNewTransfer,
    onNewFrequent,
    onEditFrequent,
    onEditTransfer,
    onViewTransaction,
}: {
    onNewTransfer?: () => void;
    onNewFrequent?: () => void;
    onEditFrequent?: (frequent: FrequentTransactionRecord) => void;
    onEditTransfer?: (transaction: TransactionRecord) => void;
    onViewTransaction?: (transaction: TransactionRecord) => void;
}) {
    const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
    const [frequentTransactions, setFrequentTransactions] = useState<
        FrequentTransactionRecord[]
    >([]);
    const [cuentas, setCuentas] = useState<FinancialAccount[]>([]);
    const [loadingTransactions, setLoadingTransactions] = useState(true);
    const [loadingFrequents, setLoadingFrequents] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [listTab, setListTab] = useState<TransferListTab>("transacciones");
    const [search, setSearch] = useState("");
    const [frequentSearch, setFrequentSearch] = useState("");
    const [fromAccountFilter, setFromAccountFilter] = useState("");
    const [toAccountFilter, setToAccountFilter] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [frequentPage, setFrequentPage] = useState(1);
    const [registerFrequent, setRegisterFrequent] =
        useState<FrequentTransactionRecord | null>(null);
    const [registerOrigin, setRegisterOrigin] = useState<ModalOrigin | null>(null);
    const [registerOpen, setRegisterOpen] = useState(false);
    const reduceMotion = useReducedMotion();
    const fade = { duration: reduceMotion ? 0 : 0.22, ease: "easeOut" as const };

    function openRegisterFrequent(
        frequent: FrequentTransactionRecord,
        trigger: HTMLElement,
    ) {
        setRegisterFrequent(frequent);
        setRegisterOrigin(modalOriginFromElement(trigger));
        setRegisterOpen(true);
    }

    function closeRegisterFrequent() {
        setRegisterOpen(false);
    }

    const itemsPerPage = 5;

    const normalizeSearch = search.trim().toLocaleLowerCase("es");
    const visibleTransactions = transactions.filter((transaction) => {
        const matchesSearch =
            normalizeSearch.length === 0 ||
            transaction.concept.toLocaleLowerCase("es").includes(normalizeSearch);
        const matchesFromAccount =
            fromAccountFilter === "" ||
            transaction.from_account?.id === fromAccountFilter;
        const matchesToAccount =
            toAccountFilter === "" ||
            transaction.to_account?.id === toAccountFilter;
        return matchesSearch && matchesFromAccount && matchesToAccount;
    });

    const totalPages = Math.ceil(visibleTransactions.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedTransactions = visibleTransactions.slice(startIndex, endIndex);

    const normalizeFrequentSearch = frequentSearch.trim().toLocaleLowerCase("es");
    const visibleFrequents = frequentTransactions.filter((frequent) =>
        normalizeFrequentSearch.length === 0
        || frequent.name.toLocaleLowerCase("es").includes(normalizeFrequentSearch),
    );
    const frequentTotalPages = Math.ceil(visibleFrequents.length / itemsPerPage);
    const frequentStartIndex = (frequentPage - 1) * itemsPerPage;
    const frequentEndIndex = frequentStartIndex + itemsPerPage;
    const paginatedFrequents = visibleFrequents.slice(
        frequentStartIndex,
        frequentEndIndex,
    );

    useEffect(() => {
        setFrequentPage(1);
    }, [frequentSearch]);

    useEffect(() => {
        if (frequentTotalPages === 0) {
            setFrequentPage(1);
            return;
        }
        if (frequentPage > frequentTotalPages) setFrequentPage(frequentTotalPages);
    }, [frequentPage, frequentTotalPages]);

    useEffect(() => {
        let active = true;

        const getAllData = async () => {
            try {
                const [transacciones, frecuentes, cuentas] = await Promise.all([
                    listTransactions(),
                    listFrequentTransactions({ type: "transfer" }),
                    listFinancialAccounts(),
                ]);

                if (!active) return;

                setTransactions(transactionOf(transacciones, "transfer"));
                setFrequentTransactions(frecuentes);
                setCuentas(cuentas);
                setLoadError("");
            } catch (error: unknown) {
                if (!active) return;

                setLoadError(
                    error instanceof ApiError
                        ? error.message
                        : "No se pudieron cargar algunas de las entidades.",
                );
            } finally {
                if (active) {
                    setLoadingTransactions(false);
                    setLoadingFrequents(false);
                }
            }
        }

        getAllData();

        return () => {
            active = false;
        };
    }, []);

    const onSuccess = async () => {
        const all = await listTransactions();
        setTransactions(transactionOf(all, "transfer"));
    }

    const totalMovilizado = transactions.reduce((acc, transfer) => acc + transfer.amount, 0);
    const totalTransferenciasCompletadas = transactions.filter((transfer) => transfer.status === "completed").length

    stats[0].value = `$${totalMovilizado.toLocaleString("es-MX")}`;
    stats[0].note = `${totalTransferenciasCompletadas === 1 
        ? `${totalTransferenciasCompletadas} transferencia realizada`
        : `${totalTransferenciasCompletadas} transferencias realizada`}`;

    const transferenciasCompletadas = transactions.filter(transfer => transfer.status === "completed");

    const transferenciasOrigenMayorMonto = obtenerMontosTotales("from_account", transferenciasCompletadas);
    const cuentaOrigenMayorMonto = Object.entries(transferenciasOrigenMayorMonto)
        .sort((a, b) => b[1] - a[1])[0];

    const nombreCuentaOrigenMayor = cuentaOrigenMayorMonto ? cuentaOrigenMayorMonto[0] : "";
    const montoCuentaOrigenMayor = cuentaOrigenMayorMonto ? cuentaOrigenMayorMonto[1] : "";

    stats[1].value = String(nombreCuentaOrigenMayor);
    stats[1].note = `$${montoCuentaOrigenMayor.toLocaleString("es-MX")} transferidos`;

    const transferenciasDestinoMayorMonto = obtenerMontosTotales("to_account", transferenciasCompletadas);
    const cuentaDestinoMayorMonto = Object.entries(transferenciasDestinoMayorMonto)
        .sort((a, b) => b[1] - a[1])[0];

    const nombreCuentaDestinoMayor = cuentaDestinoMayorMonto ? cuentaDestinoMayorMonto[0] : "";
    const montoCuentaDestinoMayor = cuentaDestinoMayorMonto ? cuentaDestinoMayorMonto[1] : "";

    stats[2].value = String(nombreCuentaDestinoMayor);
    stats[2].note = `$${montoCuentaDestinoMayor.toLocaleString("es-MX")} recibidos`;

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

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="rounded-2xl border border-border bg-overlay-soft p-5"
                    >
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                            <stat.icon className="h-5 w-5 text-foreground/60" />
                            {stat.label}
                        </p>
                        <AnimatePresence mode="wait" initial={false}>
                            {loadingTransactions ? (
                                <motion.div
                                    key="stat-skeleton"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={fade}
                                    className="mt-2 space-y-2"
                                >
                                    <Skeleton width={128} height={28} radius={8} />
                                    <Skeleton width={88} height={12} radius={6} />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="stat-value"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={fade}
                                >
                                    <p className="mt-2 font-display text-2xl font-bold tracking-tight">
                                        {stat.money
                                            ? `${stat.value === "" ? "$0" : stat.value} MXN`
                                            : stat.value === ""
                                                ? "0"
                                                : stat.value}
                                    </p>
                                    <p className="mt-1 text-xs font-medium text-subtle">
                                        {stat.note === "" ? "Sin registro" : stat.note}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </div>

            <div
                className="mt-8 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-overlay p-1.5 sm:inline-grid sm:w-auto"
                role="tablist"
                aria-label="Vistas de transferencias"
            >
                {TRANSFER_LIST_TABS.map((tab) => {
                    const active = listTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setListTab(tab.id)}
                            className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors sm:px-5 ${
                                active
                                    ? "bg-primary/10 text-primary ring-1 ring-primary/25"
                                    : "text-subtle hover:text-foreground"
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <div
                className="mt-6 min-w-0 max-w-full rounded-2xl border border-border bg-surface"
                aria-busy={
                    (listTab === "transacciones" && loadingTransactions)
                    || (listTab === "frecuentes" && loadingFrequents)
                }
            >
                <AnimatePresence mode="wait" initial={false}>
                {listTab === "frecuentes" ? (
                    <motion.div
                        key={loadingFrequents ? "frecuentes-loading" : "frecuentes"}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={fade}
                    >
                        {!loadingFrequents && frequentTransactions.length === 0 ? (
                            <EmptyFrequentTransfers onAdd={onNewFrequent} />
                        ) : (
                            <>
                                {loadingFrequents ? (
                                    <span className="sr-only">
                                        Cargando transferencias frecuentes
                                    </span>
                                ) : null}
                                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm sm:max-w-xs">
                                        <Search className="h-4 w-4 text-faint" />
                                        <input
                                            placeholder="Buscar por nombre…"
                                            disabled={loadingFrequents}
                                            value={frequentSearch}
                                            onChange={(e) => setFrequentSearch(e.target.value)}
                                            className="w-full bg-transparent outline-none placeholder:text-faint disabled:cursor-not-allowed"
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        onClick={onNewFrequent}
                                        disabled={!onNewFrequent || loadingFrequents}
                                        className="btn-glow inline-flex items-center justify-center gap-2 self-start rounded-full bg-button px-4 py-2 text-sm font-semibold text-button-foreground hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <Plus className="h-4 w-4" />
                                        Agregar frecuente
                                    </button>
                                </div>

                                <div className="min-h-91 max-w-full overflow-x-auto">
                                    <motion.div
                                        key={loadingFrequents ? "loading" : frequentPage}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={fade}
                                        className="w-fit min-w-full"
                                    >
                                        <table className="w-full min-w-0 text-left text-sm">
                                            <thead>
                                                <tr className="border-y border-border bg-overlay-soft/80 text-[10px] font-medium uppercase tracking-wide text-faint">
                                                    <th className="px-5 py-3 font-medium">Nombre</th>
                                                    <th className="px-5 py-3 font-medium">Concepto</th>
                                                    <th className="px-5 py-3 font-medium">Cuentas</th>
                                                    <th className="px-5 py-3 font-medium">Estado</th>
                                                    <th className="px-3 py-3 font-medium">Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-border">
                                                {loadingFrequents ? (
                                                    <FrequentsTableSkeleton />
                                                ) : (
                                                    paginatedFrequents.map((frequent, index) => (
                                                        <tr
                                                            key={frequent.id}
                                                            role="button"
                                                            tabIndex={0}
                                                            aria-label={`Registrar movimiento con ${frequent.name}`}
                                                            onClick={(event) =>
                                                                openRegisterFrequent(
                                                                    frequent,
                                                                    event.currentTarget,
                                                                )
                                                            }
                                                            onKeyDown={(event) => {
                                                                if (
                                                                    event.key === "Enter"
                                                                    || event.key === " "
                                                                ) {
                                                                    event.preventDefault();
                                                                    openRegisterFrequent(
                                                                        frequent,
                                                                        event.currentTarget,
                                                                    );
                                                                }
                                                            }}
                                                            className="cursor-pointer transition-colors hover:bg-overlay-soft"
                                                        >
                                                            <td className="px-5 py-3.5">
                                                                <div className="flex items-center gap-3">
                                                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                                                                        <Bookmark className="h-4 w-4" />
                                                                    </span>
                                                                    <span className="whitespace-nowrap text-[12px] font-medium text-foreground">
                                                                        {frequent.name}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                            <td className="whitespace-nowrap px-5 py-3.5 text-[11px] text-muted-foreground">
                                                                {frequent.concept}
                                                            </td>
                                                            <td className="whitespace-nowrap px-5 py-3.5 text-[11px] text-muted-foreground">
                                                                {frequent.from_account?.name
                                                                    ?? "Sin origen"}
                                                                {" → "}
                                                                {frequent.to_account?.name
                                                                    ?? "Sin destino"}
                                                            </td>
                                                            <td className="whitespace-nowrap px-5 py-3.5 text-[11px]">
                                                                <EstadoBadge
                                                                    estado={frequent.default_status}
                                                                />
                                                            </td>
                                                            <td
                                                                className="px-3 py-3.5"
                                                                onClick={(event) =>
                                                                    event.stopPropagation()
                                                                }
                                                                onKeyDown={(event) =>
                                                                    event.stopPropagation()
                                                                }
                                                            >
                                                                <RowActionsMenu
                                                                    buttonLabel={`Acciones de ${frequent.name}`}
                                                                    opensUp={
                                                                        index > 0
                                                                        || paginatedFrequents.length
                                                                            - 1
                                                                            === index
                                                                    }
                                                                    actions={[
                                                                        {
                                                                            label: "Registrar movimiento",
                                                                            icon: Plus,
                                                                            onSelect: (trigger) =>
                                                                                openRegisterFrequent(
                                                                                    frequent,
                                                                                    trigger,
                                                                                ),
                                                                        },
                                                                        {
                                                                            label: "Editar",
                                                                            icon: Pencil,
                                                                            onSelect: () =>
                                                                                onEditFrequent?.(
                                                                                    frequent,
                                                                                ),
                                                                        },
                                                                        {
                                                                            label: "Archivar",
                                                                            icon: Archive,
                                                                            danger: true,
                                                                        },
                                                                    ]}
                                                                />
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </motion.div>
                                </div>

                                <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                                    {loadingFrequents ? (
                                        <Skeleton width={148} height={12} radius={6} />
                                    ) : (
                                        <p className="text-xs text-muted-foreground">
                                            Mostrando{" "}
                                            {visibleFrequents.length > 0
                                                ? frequentStartIndex + 1
                                                : "0"}
                                            –
                                            {frequentEndIndex <= visibleFrequents.length
                                                ? `${frequentEndIndex}`
                                                : `${visibleFrequents.length}`}{" "}
                                            de {visibleFrequents.length} frecuentes
                                        </p>
                                    )}
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            disabled={frequentPage === 1 || loadingFrequents}
                                            onClick={() =>
                                                setFrequentPage((prev) => prev - 1)
                                            }
                                            aria-label="Página anterior"
                                            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                        {Array.from(
                                            { length: frequentTotalPages },
                                            (_, index) => (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    disabled={loadingFrequents}
                                                    onClick={() => setFrequentPage(index + 1)}
                                                    className={`${
                                                        frequentPage === index + 1
                                                            ? "border-muted bg-overlay-strong text-muted-foreground/80"
                                                            : "border-border bg-white text-muted-foreground"
                                                    } grid h-8 w-8 place-items-center rounded-lg border text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50`}
                                                >
                                                    {index + 1}
                                                </button>
                                            ),
                                        )}
                                        <button
                                            type="button"
                                            disabled={
                                                frequentPage >= frequentTotalPages
                                                || loadingFrequents
                                            }
                                            onClick={() =>
                                                setFrequentPage((prev) => prev + 1)
                                            }
                                            aria-label="Página siguiente"
                                            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </motion.div>
                ) : listTab === "programados" ? (
                    <motion.div
                        key="programados"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={fade}
                    >
                        <EmptyScheduledTransfers />
                    </motion.div>
                ) : !loadingTransactions && transactions.length === 0 ? (
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={fade}
                    >
                        <EmptyTransfers onAdd={onNewTransfer ?? (() => {})} />
                    </motion.div>
                ) : (
                    <motion.div
                        key={loadingTransactions ? "loading" : "ready"}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={fade}
                    >
                    {loadingTransactions ? (
                        <span className="sr-only">Cargando transferencias</span>
                    ) : null}
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm sm:max-w-xs">
                        <Search className="h-4 w-4 text-faint" />
                        <input
                            placeholder="Buscar por concepto…"
                            disabled={loadingTransactions}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-transparent outline-none placeholder:text-faint disabled:cursor-not-allowed"
                        />
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                        <FilterSelect
                            placeholder="Cuenta de origen"
                            options={cuentas}
                            onValueChange={setFromAccountFilter}
                        />
                        <FilterSelect
                            placeholder="Cuenta destino"
                            options={cuentas}
                            onValueChange={setToAccountFilter}
                        />
                    </div>
                </div>

                <div className="min-h-91 max-w-full overflow-x-auto">
                    <motion.div
                        key={loadingTransactions ? "loading" : currentPage}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={fade}
                        className="w-fit min-w-full"
                    >
                        <table className="w-full min-w-180 text-left text-sm">
                            <thead>
                                <tr className="border-y border-border bg-overlay-soft/80 text-[10px] font-medium uppercase tracking-wide text-faint">
                                    <th className="px-5 py-3 font-medium">Concepto</th>
                                    <th className="px-5 py-3 font-medium">Movimiento</th>
                                    <th className="px-5 py-3 font-medium">Estado</th>
                                    <th className="px-5 py-3 text-right font-medium">Monto</th>
                                    <th className="px-5 py-3 font-medium">Fecha y hora</th>
                                    <th className="w-12 px-3 py-3">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {loadingTransactions ? (
                                    <TransfersTableSkeleton />
                                ) : (
                                    paginatedTransactions.map((transaction, index) => (
                                    <tr
                                        key={transaction.id}
                                        className="transition-colors hover:bg-overlay-soft"
                                    >
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                                                    <ArrowRightLeft className="h-4 w-4" />
                                                </span>
                                                <span className="font-medium text-foreground text-[12px]">
                                                    {transaction.concept}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="inline-flex min-w-0 items-center gap-2">
                                                <CuentaCell
                                                    nombre={transaction.from_account?.name ?? "Sin cuenta"}
                                                    variant="origen"
                                                />
                                                <ArrowRight
                                                    className="h-3.5 w-3.5 shrink-0 text-faint"
                                                    aria-hidden
                                                />
                                                <CuentaCell
                                                    nombre={transaction.to_account?.name ?? "Sin cuenta"}
                                                    variant="destino"
                                                />
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-3.5">
                                            <EstadoBadge estado={transaction.status} />
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums">
                                            ${transaction.amount.toLocaleString("es-MX")}
                                            <p className="text-[10px]">MXN</p>
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-3.5 text-[11px] text-muted-foreground">
                                            {formatDateTime(transaction.occurred_at)}
                                        </td>
                                        <td className="px-3 py-3.5">
                                            <RowActionsMenu
                                                buttonLabel={`Acciones de ${transaction.concept}`}
                                                opensUp={index > 0 || transactions.length - 1 === index}
                                                actions={[
                                                    { label: "Ver transacción", icon: Eye, onSelect: () => onViewTransaction?.(transaction) },
                                                    { label: "Editar", icon: Pencil, onSelect: () => onEditTransfer?.(transaction) },
                                                    { label: "Cancelar", icon: Trash2, danger: true },
                                                ]}
                                            />
                                        </td>
                                    </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </motion.div>
                </div>

                <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                    {loadingTransactions ? (
                        <Skeleton width={180} height={12} radius={6} />
                    ) : (
                        <p className="text-xs text-muted-foreground">
                            Mostrando {visibleTransactions.length > 0 ? startIndex + 1 : "0"}–
                            {endIndex <= visibleTransactions.length
                                ? `${endIndex}`
                                : `${visibleTransactions.length}`} de {visibleTransactions.length} transferencias
                        </p>
                    )}
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                            aria-label="Página anterior"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        {Array.from({ length: totalPages }, (_, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => setCurrentPage(index + 1)}
                                className={`${currentPage === index + 1 ? "bg-overlay-strong border-muted text-muted-foreground/80" : "bg-white border-border text-muted-foreground"} border grid h-8 w-8 place-items-center rounded-lg text-sm font-medium`}
                            >
                                {index + 1}
                            </button>
                        ))}
                        <button
                            type="button"
                            disabled={currentPage >= totalPages}
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            aria-label="Página siguiente"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
                    </motion.div>
                )}
                </AnimatePresence>

                <RegisterFrequentTransactionModal
                    open={registerOpen}
                    frequent={registerFrequent}
                    origin={registerOrigin}
                    onClose={closeRegisterFrequent}
                    onSuccess={onSuccess}
                />
            </div>
        </>
    );
}