import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AppShell } from "../../components/dashboard/app-shell";
import { Providers } from "@/components/providers";
import type { Theme } from "../../components/theme-provider";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Finnancer · Panel",
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const stored = cookieStore.get("finnancer-theme")?.value;
  const initialTheme: Theme = stored === "light" ? "light" : "dark";

  return (
    <Providers>
      <AppShell initialTheme={initialTheme}>
        {children}
        <Toaster
          position="bottom-right"
          reverseOrder={false}
          gutter={12}
          toastOptions={{
            duration: 3500,
            style: {
              background: "var(--surface)",
              color: "var(--foreground)",
              border: "1px solid var(--border)",
              borderRadius: "12px",
              boxShadow: "0 8px 30px rgba(0, 0, 0, 0.35)",
            },
            iconTheme: { primary: "var(--primary)", secondary: "#000000" },
          }}
        />
      </AppShell>
    </Providers>
  );
}