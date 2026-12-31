"use client";

import { useLearning } from "./learning";
import { vocabularyProgress } from "./vocabulary";

export function useVocabulary() {
  const { bank, sessions: history, ready, failed } = useLearning();
  const notes = history.flatMap(session => session.words);
  const { count, remaining } = vocabularyProgress(bank, notes);
  return { bank, history, count, total: bank.length, pool: remaining.length ? remaining : bank, ready, failed };
}
