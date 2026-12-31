"use client";


import { useSessions } from "../_lib/sessions";

export function ReviewList({ field }: { field: "words" | "mistakes" }) {
  const history = useSessions();
  const items = [...new Set(history?.flatMap(session => session[field]))];
  if (!items.length) return null;
  return (
    <section className="mb-6 rounded-3xl bg-[#e4efdf] p-6">
      <h2 className="mb-3 font-bold">From your sessions</h2>
      <ul className="list-disc space-y-2 pl-5 wrap-anywhere">
        {items.map(item => <li key={item}>{item}</li>)}
      </ul>
    </section>
  );
}
