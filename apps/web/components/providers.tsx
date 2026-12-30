"use client";

import { FinancialSpaceProvider } from "@/app/context/financial-space-context";

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <FinancialSpaceProvider>
            {children}
        </FinancialSpaceProvider>
    );
}