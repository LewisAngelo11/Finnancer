import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function getCurrentMembership(
    supabase: Awaited<ReturnType<typeof createClient>>,
    userId: string,
) {
    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("active_financial_space_id")
        .eq("id", userId)
        .single();

    if (profileError) {
        return {
            membership: null,
            error: profileError,
        };
    }

    if (!profile.active_financial_space_id) {
        return {
            membership: null,
            error: null,
        };
    }

    const { data: membership, error: membershipError } = await supabase
        .from("financial_space_memberships")
        .select("financial_space_id, role")
        .eq("user_id", userId)
        .eq("financial_space_id", profile.active_financial_space_id)
        .maybeSingle();

    return {
        membership,
        error: membershipError,
    };
}