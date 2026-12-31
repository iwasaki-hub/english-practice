"use client";

import Link from "next/link";
import { useLearning } from "../_lib/learning";

export default function SyncStatus() {
  const { owner, failed, ready, refresh, bank, sessions, bookmarks } = useLearning();
  return (
    <section className="mt-6 rounded-2xl border border-[#dedfd2] p-5 text-sm">
      <h2 className="font-bold">Learning data sync · {failed ? "Failed" : !ready ? "Checking…" : owner ? "Connected" : "On this device"}</h2>
      {ready && owner && <p className="mt-2">{sessions.length} sessions · {bookmarks.length} saved phrases · {bank.length.toLocaleString("en-US")} vocabulary entries</p>}
      {owner === null && <p className="mt-2"><Link className="font-bold underline" href="/login">Log in</Link> to sync across devices.</p>}
      {failed && <p role="alert">Unable to refresh your records. Check your connection and try again.</p>}
      <button className="mt-2 min-h-11 text-brand underline" onClick={() => void refresh()}>Refresh learning data</button>
    </section>
  );
}
