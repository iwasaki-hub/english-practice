"use client";

import { useEffect, useState } from "react";
import { useSessions } from "./sessions";
import { vocabularyProgress, type Word } from "./vocabulary";

export function useVocabulary() {
  const [bank, setBank] = useState<Word[]>([]);
  const history = useSessions();
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const controller = new AbortController();
    fetch("/api/vocabulary", { signal: controller.signal })
      .then(response => response.ok ? response.json() : [])
      .then(setBank)
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const notes = history?.flatMap(session => session.words) ?? [];
  const { count, remaining } = vocabularyProgress(bank, notes);
  return { bank, history, count, total: bank.length, pool: remaining.length ? remaining : bank };
}
