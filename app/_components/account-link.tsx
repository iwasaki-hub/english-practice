"use client";

import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { useAccountEmail } from "../_lib/supabase/use-account-email";

export default function AccountLink() {
  const email = useAccountEmail();
  return (
    <Link href="/login" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-3 text-sm font-semibold text-white hover:bg-[#144c3a] sm:px-5">
      {email && <CircleUserRound size={20} />}
      <span className={email ? "sr-only sm:not-sr-only" : ""}>{email ? "Account" : "Log in"}</span>
    </Link>
  );
}
