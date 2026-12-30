import { GsapZoomModalShell } from "./gsap-zoom-modal-shell";
import type { ModalOrigin } from "../auth-modal-shell";
import { changeFinancialSpace } from "@/lib/services/financial-spaces";
import { useFinancialSpace } from "@/app/context/financial-space-context";
import { LoaderCircle, UserRound, Building2, ArrowDown, CheckCircle } from "lucide-react";
import { ApiError } from "@/lib/services/api";
import toast from "react-hot-toast";
import { useState } from "react";

type SpaceConfirmationDialogProps = {
    open: boolean;
    space: { id: string; name: string; type: string; };
    current: { id: string; name: string; type: string; };
    origin: ModalOrigin;
    onClose: () => void;
    onConfirm: () => void;
};

const SPACE_TYPE_LABELS: Record<string, string> = {
    personal: "Personal",
    business: "Empresarial",
};

export function SpaceConfirmationDialog({
    open,
    space,
    current,
    origin,
    onClose,
    onConfirm,
}: SpaceConfirmationDialogProps) {
    const { notifySpaceChanged } = useFinancialSpace();
    const [error, setError] = useState<string | null>(null);
    const [loadingChange, setLoadingChange] = useState(false);

    const closeModal = () => {
        setError(null);
        onClose();
    }

    const handleChangeFinancialSpace = async () => {
        let body = {
            financialSpaceId: space.id
        }

        try {
            setError(null);
            setLoadingChange(true);

            await changeFinancialSpace(body);
            onConfirm();
            notifySpaceChanged();
            closeModal();
            toast.success(
                <span>Cambiaste al espacio de <strong>{space.name}</strong>.</span>,
                { icon: <CheckCircle className="h-5 w-5 text-primary" />}
            );
        } catch (error) {
            setError(
                error instanceof ApiError
                    ? error.message
                    : "No pudimos cambiar tu espacio financiero."
            )
        } finally {
            setLoadingChange(false);
        }
    }

    return (
        <GsapZoomModalShell
            open={open}
            origin={origin}
            onClose={onClose}
            labelledBy="confirm-space-title"
        >
            <div className="h-full p-6 flex flex-col">
                <div>
                    <h2
                        id="confirm-space-title"
                        className="font-display text-xl font-bold"
                    >
                        Cambiar de espacio
                    </h2>

                    <p className="mt-1 text-sm text-subtle">
                        Estás a punto de cambiar el espacio financiero activo.
                    </p>
                    <div
                        className={`mt-5 h-5 w-full text-red-400 text-sm transition-all duration-100 ease-in-out ${
                            error
                                ? "opacity-100 translate-x-0"
                                : "opacity-0 -translate-x-1"
                        }`}
                    >
                        {error || ""}
                    </div>

                    <div className="flex flex-col gap-2 items-center bg-background rounded-xl">
                        <div className="flex gap-2 p-4 items-center w-full">
                            {current.type === "personal" && (
                                <div className="p-2 bg-primary/20 rounded-xl">
                                    <UserRound className="h-5 w-5 text-primary" />
                                </div>
                            )}
                            {current.type === "business" && (
                                <div className="p-2 bg-primary/20 rounded-xl">
                                    <Building2 className="h-5 w-5 text-primary" />
                                </div>
                            )}

                            <div className="flex flex-col text-left">
                                <span className="text-sm font-semibold">
                                    {current.name}
                                </span>
                                <small className="text-xs font-subtle">
                                    Espacio actual • {SPACE_TYPE_LABELS[current.type]}
                                </small>
                            </div>
                            <div className="flex flex-col ml-auto">
                                <small className="rounded-full border border-foreground/20 bg-foreground/10 px-2 py-1 text-xs font-medium text-foreground/70 md:flex">
                                    Actual
                                </small>
                            </div>
                        </div>

                        <ArrowDown className="h-4 w-4 text-muted-foreground"/>

                        <div className="flex gap-2 p-4 items-center w-full">
                            {space.type === "personal" && (
                                <div className="p-2 bg-primary/20 rounded-xl">
                                    <UserRound className="h-5 w-5 text-primary" />
                                </div>
                            )}
                            {space.type === "business" && (
                                <div className="p-2 bg-primary/20 rounded-xl">
                                    <Building2 className="h-5 w-5 text-primary" />
                                </div>
                            )}

                            <div className="flex flex-col text-left">
                                <span className="text-sm font-semibold">
                                    {space.name}
                                </span>
                                <small className="text-xs font-subtle">
                                    Nuevo espacio • {SPACE_TYPE_LABELS[space.type]}
                                </small>
                            </div>
                            <div className="flex flex-col ml-auto">
                                <small className="rounded-full border border-primary/30 bg-primary/10 px-2 py-1 text-xs font-medium text-primary md:flex">
                                    Destino
                                </small>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="my-4 text-xs text-subtle">
                    Al continuar, Finnancer cambiará el contexto de trabajo al espacio seleccionado.
                </p>

                <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={closeModal}
                        className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-overlay hover:text-foreground disabled:opacity-60"
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        onClick={handleChangeFinancialSpace}
                        className="btn-glow inline-flex items-center justify-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover disabled:opacity-60"
                    >
                        {loadingChange ? (
                            <>
                                <LoaderCircle className="h-4 w-4 animate-spin" />
                                Cambiabndo...
                            </>
                        ) : (
                            "Cambiar de espacio"
                        )}
                    </button>
                </div>
            </div>
        </GsapZoomModalShell>
    );
}