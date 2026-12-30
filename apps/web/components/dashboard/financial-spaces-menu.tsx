"use client";

import { ChevronDown, UserRound, Plus, Building2, RefreshCw, Check } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import {
    FinancialSpaces,
    getAllFinancialSpace,
    getCurrentFinancialSpace,
    type FinancialSpace
} from "@/lib/services/financial-spaces";
import { AnimatePresence, motion } from "motion/react";
import { Skeleton } from "../ui/skeleton";
import { type ModalOrigin, modalOriginFromElement } from "../auth-modal-shell";
import { useFinancialSpace } from "@/app/context/financial-space-context";

const SPACE_TYPE_LABELS: Record<string, string> = {
    personal: "Personal",
    business: "Empresarial",
};

const SPACE_ROLE_LABELS: Record<string, string> = {
    owner: "Propietario",
    admin: "Administrador",
    member: "Miembro",
    viewer: "Visitante"
}

function FinancialSpacesSkeleton({ count = 2 }: { count?: number }) {
    return (
        <>
            {Array.from({ length: count }, (_, index) => (
                <div
                    key={index}
                    className="flex gap-2 items-center justify-between p-4 border-b border-border"
                >
                    {/* Icon */}
                    <Skeleton width={36} height={36} radius={12} />
                    {/* Name and role */}
                    <div className="flex flex-1 flex-col gap-1.5">
                        <Skeleton width="65%" height={14} />
                        <Skeleton width="35%" height={12} />
                    </div>
                    {/* Type */}
                    <Skeleton width={76} height={24} radius={999} />
                    {/* Check */}
                    <Skeleton width={16} height={16} radius={4} />
                </div>
            ))}
        </>
    );
}

type FinancialSpaceMenuProps = {
    onSelectSpace: (
        space: { id: string; name: string, type: string },
        current: { id: string; name: string, type: string },
        origin: ModalOrigin
    ) => void;
    dialogOpen: boolean;
};

export function FinancialSpaceMenu({ onSelectSpace, dialogOpen }: FinancialSpaceMenuProps) {
    const { refreshKey } = useFinancialSpace();
    const [financialSpace, setFinancialSpace] = useState<FinancialSpace | null>(null);
    const [allFinancialSpaces, setAllFinancialSpaces] = useState<FinancialSpaces[] | null>(null);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingSpaces, setLoadingSpaces] = useState(true);
    const [spacesError, setSpacesError] = useState<string | null>(null);
    const [refresh, setRefresh] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const ref = useRef<HTMLDivElement>(null);

    function handleSpaceSelection(space: FinancialSpaces, trigger: HTMLButtonElement) {
        const origin = modalOriginFromElement(trigger);
        
        onSelectSpace(
            {
                id: space.financial_spaces.id,
                name: space.financial_spaces.name,
                type: space.financial_spaces.type
            },
            {
                id: financialSpace?.id ?? "",
                name: financialSpace?.name ?? "",
                type: financialSpace?.type ?? ""
            },
            origin
        );
    }

    useEffect(() => {
        const controller = new AbortController();

        if (!open) return;

        const getFinancialSpaces = async () => {
            try {
                setLoadingSpaces(true);
                setSpacesError(null);

                const financialSpaces = await getAllFinancialSpace(
                    controller.signal
                );

                setAllFinancialSpaces(financialSpaces);
            } catch (error) {
                if (error instanceof Error && error.name === "AbortError") {
                    return;
                }
                setAllFinancialSpaces(null);
                setSpacesError(
                    error instanceof Error
                        ? error.message
                        : "No pudimos cargar sus espacios financieros."
                    );
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingSpaces(false);
                }
            }
        }

        getFinancialSpaces();

        return () => controller.abort();
    }, [refresh, open]);

    async function loadCurrentFinancialSpace() {
        try {
            setLoading(true);
            setError(null);

            const financialSpace = await getCurrentFinancialSpace();

            setFinancialSpace(financialSpace);
        } catch (error) {
            setFinancialSpace(null);
            setError(
                error instanceof Error
                    ? error.message
                    : "No pudimos cargar el espacio financiero"
            );
        } finally {
            setLoading(false);
            setOpen(false);
        }
    }

    useEffect(() => {
        loadCurrentFinancialSpace();
    }, [refreshKey]);

    useEffect(() => {
        if (!open || dialogOpen) return;

        function handlePointerDown(event: PointerEvent) {
            if (
                ref.current &&
                !ref.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setOpen(false);
        }

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, dialogOpen]);

    const spaceLabel = error
        ? error
        : financialSpace
            ? `${financialSpace.name}`
            : "No pudimos cargar el espacio financiero";

    return (
        <div ref={ref} className="relative">
            <div className="h-5 w-35 md:w-50 items-center flex">
                <AnimatePresence mode="wait" initial={false}>
                    {loading ? (
                        <motion.div
                            key="financial-space-loading"
                            role="status"
                            aria-label="Cargando espacio financiero"
                            className="flex h-5 w-full items-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                        >
                            <Skeleton width="100%" height={30} radius={6} />
                        </motion.div>
                    ) : (
                        <motion.button
                            key={error ? "financial-space-error" : "financial-space-ready"}
                            className={`flex h-5 items-center text-sm leading-none p-4 border rounded-lg overflow-hiddene ${
                            error
                                ? "text-red-400"
                                : "text-muted-foreground"
                            } ${
                            open
                                ? "bg-primary/10 border-primary/30 text-primary"
                                : "bg-surface border-border"
                            } `}
                            role={error ? "alert" : undefined}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15, ease: "easeOut" }}
                            onClick={() => setOpen((value) => !value)}
                        >
                            <span className="max-w-20 md:max-w-40 truncate">{spaceLabel}</span>
                            <ChevronDown
                                className={`ml-2 h-4 w-4 text-faint transition-transform duration-200 ${
                                open
                                    ? "rotate-180 text-primary"
                                    : "rotate-0"
                                }`}
                            />
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>

            <AnimatePresence>
                {!loading && open && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute left-2/5 -translate-x-2/5 md:left-0 md:translate-x-0 top-8 z-50 w-90 overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-border p-4">
                            <div>
                                <p className="font-medium m-0">Mis espacios financieros</p>
                                <small className="text-xs text-subtle">Selecciona un espacio para cambiar de ámbito</small>
                            </div>
                            <button
                                onClick={() => setRefresh((value) => !value)}
                                disabled={loadingSpaces}
                                className="p-1 rounded-lg hover:bg-overlay disabled:opacity-50"
                                aria-label="Actualizar espacios financieros"
                            >
                                <RefreshCw
                                    className={`h-4 w-4 text-subtle ${
                                        loadingSpaces ? "animate-spin" : ""
                                    }`}
                                />
                            </button>
                        </div>

                        <div className="flex flex-col w-full max-h-60 overflow-y-auto">
                            {loadingSpaces ? (
                                <FinancialSpacesSkeleton count={2} />
                            ) : spacesError ? (
                                <div className="p-4 text-sm text-red-400 text-center">
                                    {spacesError}
                                </div>
                            ) : allFinancialSpaces && allFinancialSpaces.length > 0 ? (
                                allFinancialSpaces.map((space) => (
                                    <button
                                        key={space.financial_spaces?.id}
                                        type="button"
                                        disabled={space.financial_spaces.id === financialSpace?.id}
                                        onClick={(event) =>
                                            handleSpaceSelection(space, event.currentTarget)
                                        }
                                        className="flex w-full gap-2 items-center justify-between p-4 border-b border-border transition-colors hover:bg-overlay-soft"
                                    >
                                        <div className="flex gap-2">
                                            {space.financial_spaces?.type === "personal" && (
                                                <div className="p-2 bg-primary/20 rounded-xl">
                                                    <UserRound className="h-5 w-5 text-primary" />
                                                </div>
                                            )}
                                            {space.financial_spaces?.type === "business" && (
                                                <div className="p-2 bg-primary/20 rounded-xl">
                                                    <Building2 className="h-5 w-5 text-primary" />
                                                </div>
                                            )}

                                            <div className="flex flex-col text-left">
                                                <span className="text-sm font-semibold">
                                                    {space.financial_spaces?.name}
                                                </span>

                                                <small className="text-xs text-subtle">
                                                    {SPACE_ROLE_LABELS[space?.role]}
                                                </small>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-1 text-xs font-medium text-primary md:flex">
                                                {SPACE_TYPE_LABELS[space.financial_spaces?.type]}
                                            </span>
                                            {space.financial_spaces.id === financialSpace?.id ? (<Check className="w-4 h-4 text-foreground" />) : (<div className="w-4 h-4" />)}
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="p-4 text-sm text-subtle text-center">
                                    No hay espacios financieros disponibles.
                                </div>
                            )}
                        </div>
                        <div className="p-4">
                            <button
                                disabled
                                className="btn-glow inline-flex items-center justify-center gap-2 self-start rounded-full bg-button px-4 py-2
                                    text-sm font-semibold text-button-foreground hover:bg-button-hover sm:self-auto
                                    disabled:opacity-80 disabled:cursor-not-allowed"
                            >
                                <Plus className="h-4 w-4 text-button-foreground"/>
                                Nuevo Espacio
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}