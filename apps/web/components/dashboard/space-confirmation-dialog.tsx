import { GsapZoomModalShell } from "./gsap-zoom-modal-shell";
import type { ModalOrigin } from "../auth-modal-shell";
import { changeFinancialSpace } from "@/lib/services/financial-spaces";
import { useFinancialSpace } from "@/app/context/financial-space-context";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { ApiError } from "@/lib/services/api";
import { useState } from "react";

type SpaceConfirmationDialogProps = {
    open: boolean;
    space: { id: string; name: string };
    origin: ModalOrigin;
    onClose: () => void;
    onConfirm: () => void;
};

export function SpaceConfirmationDialog({
    open,
    space,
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
            <div className="h-full p-6 flex flex-col justify-between">
                <div className="mt-10 md:mt-0">
                    <h2
                        id="confirm-space-title"
                        className="font-display text-xl font-bold"
                    >
                        ¿Cambiar de espacio financiero?
                    </h2>

                    <p className="mt-1 text-sm text-subtle">
                        Estás a punto de cambiar al espacio{" "}
                        <strong>{space.name}</strong>.
                        ¿Deseas continuar?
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
                </div>


                <div className="mt-10 flex flex-col-reverse md:flex-row justify-end gap-3">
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