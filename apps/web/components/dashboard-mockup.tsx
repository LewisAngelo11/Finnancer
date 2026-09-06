import {
  ArrowDownRight,
  ArrowUpRight,
  CircleDollarSign,
  FileCheck2,
  LayoutDashboard,
  Receipt,
  Search,
  Wallet,
} from "lucide-react";

const bars = [
  { h: "38%", v: "Ene" },
  { h: "52%", v: "Feb" },
  { h: "44%", v: "Mar" },
  { h: "66%", v: "Abr" },
  { h: "58%", v: "May" },
  { h: "82%", v: "Jun" },
  { h: "90%", v: "Jul" },
  { h: "74%", v: "Ago" },
  { h: "96%", v: "Sep", highlight: true },
];

const transactions = [
  { concept: "Venta mensualidad SaaS", amount: "+5.400", positive: true },
  { concept: "Nómina equipo", amount: "-2.100", positive: false },
  { concept: "Marketing digital", amount: "-850", positive: false },
];

export function DashboardMockup() {
  return (
    <div className="glass-card relative overflow-hidden rounded-3xl bg-[#0a0a0a]/90 p-3 text-left shadow-[0_40px_120px_-20px_rgb(0_0_0/0.6)] sm:p-4">
      <div className="bg-grid-dark absolute inset-0 opacity-40" />
      <div className="relative flex flex-col overflow-hidden rounded-2xl bg-[#0e0e0e] ring-1 ring-white/10">
        <div className="flex h-9 items-center gap-1.5 border-b border-white/5 px-3.5 sm:px-4">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          <span className="ml-2 text-[11px] text-neutral-500 sm:ml-3">
            Finnancer · Resumen financiero
          </span>
        </div>
        <div className="flex flex-col sm:flex-row">
        <aside className="hidden flex-col gap-3 border-r border-white/5 p-5 sm:flex">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 text-white">
              <LayoutDashboard className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-white">Panel</span>
          </div>
          {["Resumen", "Facturación", "Reportes", "Impuestos"].map((item, i) => (
            <div
              key={item}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium ${
                i === 0 ? "bg-white/10 text-white" : "text-neutral-500"
              }`}
            >
              {i === 1 ? (
                <Receipt className="h-3.5 w-3.5" />
              ) : i === 2 ? (
                <FileCheck2 className="h-3.5 w-3.5" />
              ) : (
                <CircleDollarSign className="h-3.5 w-3.5" />
              )}
              {item}
            </div>
          ))}
        </aside>

        <div className="flex-1 bg-[#0e0e0e] p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                Hola, Laura
              </p>
              <h3 className="text-base font-semibold text-white sm:text-lg">
                Resumen financiero
              </h3>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-[11px] text-neutral-500 ring-1 ring-white/10">
              <Search className="h-3 w-3" />
              Buscar…
            </div>
          </div>

          <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-xl bg-white/4 p-3 ring-1 ring-white/10">
              <p className="flex items-center gap-1 text-[11px] text-neutral-400">
                <ArrowUpRight className="h-3 w-3 text-primary" />
                Ingresos
              </p>
              <p className="mt-1 text-sm font-bold text-white sm:text-lg">
                €28.4k
              </p>
              <p className="mt-0.5 text-[10px] text-neutral-500">+12.4%</p>
            </div>
            <div className="rounded-xl bg-white/4 p-3 ring-1 ring-white/10">
              <p className="flex items-center gap-1 text-[11px] text-neutral-400">
                <ArrowDownRight className="h-3 w-3 text-neutral-500" />
                Gastos
              </p>
              <p className="mt-1 text-sm font-bold text-white sm:text-lg">
                €12.9k
              </p>
              <p className="mt-0.5 text-[10px] text-neutral-500">+3.1%</p>
            </div>
            <div className="rounded-xl bg-white/6 p-3 ring-1 ring-white/15">
              <p className="flex items-center gap-1 text-[11px] text-neutral-300">
                <Wallet className="h-3 w-3 text-primary" />
                Utilidad
              </p>
              <p className="mt-1 text-sm font-bold text-white sm:text-lg">
                €15.5k
              </p>
              <p className="mt-0.5 text-[10px] text-neutral-500">+21.7%</p>
            </div>
          </div>

          <div className="grid gap-2 sm:gap-3 sm:grid-cols-[1.7fr_1fr]">
            <div className="rounded-xl bg-white/4 p-4 ring-1 ring-white/10">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold text-white">
                  Flujo de caja mensual
                </p>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-neutral-300">
                  2025
                </span>
              </div>
              <div className="flex h-28 gap-1.5 sm:h-32 sm:gap-2">
                {bars.map((bar) => (
                  <div key={bar.v} className="flex flex-1 flex-col items-center justify-end gap-1.5">
                    <div
                      className={`w-full origin-bottom rounded-md ${
                        bar.highlight
                          ? "bg-linear-to-t from-primary/30 to-primary"
                          : "bg-white/15"
                      }`}
                      style={{ height: bar.h, animation: "grow-bar 0.9s ease-out both" }}
                    />
                    <span className="text-[9px] text-neutral-500">{bar.v}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col rounded-xl bg-white/4 p-4 ring-1 ring-white/10">
              <p className="mb-3 text-xs font-semibold text-white">
                Distribución
              </p>
              <div className="donut mx-auto my-1 grid h-24 w-24 shrink-0 place-items-center rounded-full p-2 sm:h-28 sm:w-28">
                <div className="grid h-full w-full place-items-center rounded-full bg-[#0e0e0e] text-center">
                  <div>
                    <p className="text-[10px] text-neutral-500">Recuperado</p>
                    <p className="text-sm font-bold text-white">94.2%</p>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  Pagado
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  Pendiente
                </span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 rounded-xl bg-white/4 p-4 ring-1 ring-white/10">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-xs font-semibold text-white">
                Movimientos recientes
              </p>
              <span className="text-[10px] font-medium text-white">Ver todo</span>
            </div>
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div
                  key={tx.concept}
                  className="flex items-center justify-between text-[11px]"
                >
                  <span className="text-neutral-400">{tx.concept}</span>
                  <span
                    className={`font-semibold ${
                      tx.positive ? "text-primary" : "text-neutral-500"
                    }`}
                  >
                    {tx.amount} €
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}