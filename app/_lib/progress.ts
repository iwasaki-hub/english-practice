import type { Session } from "./session-model";
import { headword, normalize, type Word } from "./vocabulary";

const japan = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" });

export function dayKey(date: Date) {
  return japan.format(date);
}

export type Day = {
  date: string;
  sessions: Session[];
  words: { text: string; note: string; level?: string }[];
  covered: number;
};

export function dailyHistory(history: Session[], bank: Word[]) {
  const levels = new Map(bank.map(([word, level]) => [normalize(word), level]));
  const seen = new Set<string>();
  const days = new Map<string, Day>();
  let covered = 0;

  for (const session of [...history].sort((a, b) => a.savedAt.localeCompare(b.savedAt))) {
    const date = dayKey(new Date(session.savedAt));
    const day: Day = days.get(date) ?? { date, sessions: [], words: [], covered };
    day.sessions.push(session);
    for (const note of session.words) {
      const text = headword(note);
      const key = normalize(text);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const level = levels.get(key);
      if (level) covered++;
      day.words.push({ text, note, level });
    }
    day.covered = covered;
    days.set(date, day);
  }
  return [...days.values()];
}

export function chartDays(days: Day[], end: string, length: number) {
  const byDate = new Map(days.map(day => [day.date, day]));
  const last = Date.parse(end);
  const start = last - (length - 1) * 86400000;
  let covered = 0;
  for (const day of days) {
    if (Date.parse(day.date) < start) covered = day.covered;
  }
  return Array.from({ length }, (_, i) => {
    const date = new Date(start + i * 86400000).toISOString().slice(0, 10);
    const day = byDate.get(date);
    if (day) covered = day.covered;
    return day ?? { date, sessions: [], words: [], covered };
  });
}

export function percent(count: number, total: number) {
  return total ? Number((100 * count / total).toFixed(2)) + "%" : "—";
}
