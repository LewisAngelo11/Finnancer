import type { Metadata } from "next";
import { AppShell } from "../../components/dashboard/app-shell";

export const metadata: Metadata = {
  title: "Finnancer · Panel",
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}