import { createClient } from "@/lib/supabase/server";
import { Overview } from "../../components/dashboard/panel/overview";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  const authUser = data.user;
  const user = authUser
    ? {
        id: authUser.id,
        email: authUser.email ?? "",
        name:
          authUser.user_metadata?.name ??
          authUser.email?.split("@")[0] ??
          "Usuario",
      }
    : null;

  return <Overview user={user} />;
}