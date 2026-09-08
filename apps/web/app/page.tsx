import { createClient } from "../lib/supabase/server";
import { Landing } from "../components/landing";

export default async function HomePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return <Landing initialHasSession={Boolean(data.user)} />;
}