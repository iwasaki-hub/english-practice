export type Summary = {
  words: string[];
  mistakes: string[];
  expressions: string[];
  pronunciation: string[];
  score: number | null;
  challenge: string;
};

export type Session = Summary & { savedAt: string };

export function parseSummary(value: unknown): Summary {
  if (!value || typeof value !== "object") throw new Error("Invalid summary");
  const data = value as Record<string, unknown>;
  function list(field: string): string[] {
    const items = data[field];
    if (!Array.isArray(items) || items.length > 20 ||
        !items.every(item => typeof item === "string" && item.trim() && item.length <= 500)) {
      throw new Error("Invalid " + field);
    }
    return items;
  }
  const { score, challenge } = data;
  if (score !== null && (typeof score !== "number" || !Number.isInteger(score) || score < 0 || score > 100)) {
    throw new Error("Invalid score");
  }
  if (typeof challenge !== "string" || challenge.length > 500) throw new Error("Invalid challenge");
  return {
    words: list("words"), mistakes: list("mistakes"), expressions: list("expressions"),
    pronunciation: list("pronunciation"), score, challenge,
  };
}

export function decode(raw: string): Session[] {
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error("Invalid history");
  return data.map(item => {
    if (typeof item?.savedAt !== "string" || new Date(item.savedAt).toISOString() !== item.savedAt) throw new Error("Invalid date");
    return { ...parseSummary(item), savedAt: item.savedAt };
  });
}

export function mergeSessions(...sources: Session[][]) {
  const entries = new Map<string, Session>();
  for (const session of sources.flat()) {
    entries.set(JSON.stringify(session), session);
  }
  return [...entries.values()].sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}
