import { Eye, Wallet } from "lucide-react";
import type { TotalBalanceData } from "../types";

type WidgetCardProps = {
    data: TotalBalanceData
};

function formatWidgetAmount(amount: number) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN",
        maximumFractionDigits: 0,
    }).format(amount);
}

export function TotalBalanceWidget({ data }: WidgetCardProps) {
    const totalBalance = data.accounts.reduce((acc, account) => acc + account.amount, 0);

    return (
        <section className="rounded-2xl h-full flex flex-col justify-between border border-border bg-surface p-4 sm:p-5">
            <div className="w-full flex justify-between">
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Wallet className="h-4 w-4 text-primary"/>
                    Saldo total
                </p>
                <button className="p-1 border border-border bg-surface w-fit rounded-lg">
                    <Eye className="h-4 w-4"/>
                </button>
            </div>

            <p className="mt-2 font-display text-2xl lg:text-4xl font-bold tracking-tight">
                {formatWidgetAmount(data.total)}
            </p>

            <div className="mt-2 h-5 w-full flex overflow-hidden items-center rounded-full bg-border">
                {data.accounts.map((account, index) => {
                    const porcentageAmount = Math.ceil((account.amount / totalBalance) * 100);

                    return (
                        <span
                            key={account.id}
                            className={`h-full flex items-center justify-center text-xs font-semibold ${
                                index === 0
                                    ? "bg-primary/80"
                                    : index === 1
                                        ? "bg-muted-foreground text-muted"
                                        : "bg-faint"
                            }`}
                            style={{ width: `${porcentageAmount}%` }}
                        >
                            {porcentageAmount > 7 ? `${porcentageAmount}%` : ""}
                        </span>
                    );
                })}
            </div>

            <div className="mt-2 w-full flex flex-col">
                {data.accounts.map((account, index) => (
                    <div
                        key={account.id}
                        className="flex items-center justify-between border-b border-border p-1"
                    >
                        <div className="flex gap-2 items-center">
                            <span className={`h-3 w-3 rounded-full ${
                                index === 0
                                    ? "bg-primary/80 text-muted"
                                    : index === 1
                                        ? "bg-muted-foreground text-muted"
                                        : "bg-faint"
                            }`}/>
                            <p className="text-xs">{account.name}</p>
                        </div>
                        <p className="text-md font-semibold text-sm">{formatWidgetAmount(account.amount)}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}