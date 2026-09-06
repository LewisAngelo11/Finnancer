import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AppShell } from "../../components/dashboard/app-shell";
import type { Theme } from "../../components/theme-provider";

export const metadata: Metadata = {
  title: "Finnancer · Panel",
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const stored = cookieStore.get("finnancer-theme")?.value;
  const initialTheme: Theme = stored === "light" ? "light" : "dark";

  return <AppShell initialTheme={initialTheme}>{children}</AppShell>;
}