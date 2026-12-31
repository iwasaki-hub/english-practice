export type Word = [string, string];

export function normalize(text: string) {
  return text.trim().toLowerCase().replaceAll("’", "'");
}

export function headword(line: string) {
  return line.split(/\s+[—–-]\s+|[:|]/)[0].trim();
}

export function vocabularyProgress(bank: Word[], notes: string[]) {
  const logged = new Set(notes.map(line => normalize(headword(line))));
  const remaining = bank.filter(([word]) => !logged.has(normalize(word)));
  return { remaining, count: bank.length - remaining.length };
}

export function pickWords(pool: Word[], previous: string[]) {
  const fresh = pool.filter(([word]) => !previous.includes(word));
  const source = fresh.length >= 16 ? fresh : pool;
  const shuffled = source.map(([word, level]) => ({ word, level, rank: Math.random() }))
    .sort((a, b) => a.rank - b.rank);
  const intermediate = shuffled.filter(item => item.level.startsWith("B")).slice(0, 8);
  return [...intermediate, ...shuffled.filter(item => !intermediate.includes(item))]
    .slice(0, 16).map(item => item.word);
}
