"use client";

import { useEffect, useState } from "react";
import { createClient } from "./client";

// Presentation only. Protected data must be authorized on the server or via RLS.
export function useAccountEmail() {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return;
    const { data } = createClient().auth.onAuthStateChange((_, session) => {
      setEmail(session?.user.email ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return email;
}
