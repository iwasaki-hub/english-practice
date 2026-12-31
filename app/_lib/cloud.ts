import { createClient } from "./supabase/client";
import { parseSummary, type Session } from "./session-model";
import type { Word } from "./vocabulary";

export type Records = { sessions: Session[]; bookmarks: string[] };

export async function loadRecords(owner: string): Promise<Records> {
  const client = createClient();
  const sessions: Session[] = [];
  for (let start = 0; ; start += 500) {
    const { data, error } = await client.from("session_summaries")
      .select("savedAt,words,mistakes,expressions,pronunciation,score,challenge")
      .eq("user_id", owner).order("savedAt", { ascending: false }).range(start, start + 499);
    if (error) throw error;
    for (const row of data) {
      sessions.push({ ...parseSummary(row), savedAt: new Date(row.savedAt).toISOString() });
    }
    if (data.length < 500) break;
  }
  const { data, error } = await client.from("bookmarks").select("phrase_id").eq("user_id", owner);
  if (error) throw error;
  return { sessions, bookmarks: data.map(row => row.phrase_id) };
}

export async function loadBank(owner: string): Promise<Word[]> {
  const words: Word[] = [];
  for (let start = 0; ; start += 1000) {
    const { data, error } = await createClient().from("vocabulary").select("headword,cefr")
      .eq("user_id", owner).order("headword").range(start, start + 999);
    if (error) throw error;
    for (const row of data) words.push([row.headword, row.cefr ?? "Other"]);
    if (data.length < 1000) return words;
  }
}

export async function writeSession(owner: string, entry: Session) {
  const { error } = await createClient().rpc("save_learning_session", {
    p_user_id: owner, p_saved_at: entry.savedAt, p_words: entry.words,
    p_mistakes: entry.mistakes, p_expressions: entry.expressions,
    p_pronunciation: entry.pronunciation, p_score: entry.score, p_challenge: entry.challenge,
  });
  if (error) throw error;
}

export async function writeBookmark(owner: string, id: string, save: boolean) {
  const table = createClient().from("bookmarks");
  const { error } = save
    ? await table.upsert({ user_id: owner, phrase_id: id }, { ignoreDuplicates: true })
    : await table.delete().eq("user_id", owner).eq("phrase_id", id);
  if (error) throw error;
}
