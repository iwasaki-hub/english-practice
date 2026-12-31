"use client";

import { useVocabulary } from "../_lib/use-vocabulary";

export default function VocabularyProgress() {
  const { count, total } = useVocabulary();
  if (!total) return null;
  return (
    <section className="mb-6 rounded-3xl bg-[#e4efdf] p-6">
      <h2 className="font-bold">Oxford 3000 · {count.toLocaleString("en-US")} / {total.toLocaleString("en-US")}</h2>
      <progress className="my-2 w-full accent-brand" aria-label="Words logged" value={count} max={total} />
      <p className="text-sm">Distinct words and phrases recorded in your Learning Log. Different meanings of the same spelling count once.</p>
    </section>
  );
}
