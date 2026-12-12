"use client";

import { useEffect, useState } from "react";
import type { User } from "@/lib/user";
import { getCurrentUser } from "@/lib/services/auth";

type UseCurrentUserResult = {
  user: User | null;
  loading: boolean;
};

export function useCurrentUser(): UseCurrentUserResult {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let checking = false;

    async function checkUser() {
      if (checking) return;
      checking = true;
      try {
        const currentUser = await getCurrentUser();
        if (!cancelled) setUser(currentUser);
      } catch {
        // apiRequest redirige ante un 401. Un fallo de red no invalida la sesión.
      } finally {
        checking = false;
        if (!cancelled) setLoading(false);
      }
    }

    function onResume() {
      if (document.visibilityState === "visible") void checkUser();
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) onResume();
    }

    void checkUser();
    window.addEventListener("focus", onResume);
    document.addEventListener("visibilitychange", onResume);
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onResume);
      document.removeEventListener("visibilitychange", onResume);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return { user, loading };
}
