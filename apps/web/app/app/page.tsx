import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Overview } from "../../components/dashboard/panel/overview";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/");

  return (
    <Overview
      user={{
        id: user.id,
        email: user.email ?? "",
        name: user.user_metadata?.name ?? user.email?.split("@")[0] ?? "Usuario",
      }}
    />
  );
}
