"use client";

import {
    createContext,
    useContext,
    useState,
    type ReactNode,
} from "react";

type FinancialSpaceContextType = {
    refreshKey: number;
    notifySpaceChanged: () => void;
};

const FinancialSpaceContext = createContext<FinancialSpaceContextType | null>(null);

export function FinancialSpaceProvider({ children }: { children: ReactNode }) {
    const [refreshKey, setRefreshKey] = useState(0);

    function notifySpaceChanged() {
        setRefreshKey((current) => current + 1);
    }

    return (
        <FinancialSpaceContext.Provider
            value={{ refreshKey, notifySpaceChanged }}
        >
            { children }
        </FinancialSpaceContext.Provider>
    );
}

export function useFinancialSpace() {
    const context = useContext(FinancialSpaceContext);

    if (!context) {
        throw new Error(
            "useFinancialSpace debe utilizarse dentro de FinancialSpaceProvider"
        );
    }

    return context;
}