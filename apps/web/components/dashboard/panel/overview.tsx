import type { User } from "@/lib/user";
import { CustomizePanelButton } from "./customize-panel-button";
import { DashboardGrid } from "./dashboard-grid";

export function Overview({ user }: { user: User | null }) {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">
            Hola, {user?.name.split(" ")[0] ?? "Usuario"}
          </p>

          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Resumen financiero
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <CustomizePanelButton />
        </div>
      </div>

      <DashboardGrid />
    </>
  );
}
