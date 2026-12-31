"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createClient } from "./supabase/client";
import { loadBank, loadRecords, writeBookmark, writeSession, type Records } from "./cloud";
import { decode, mergeSessions, type Session } from "./session-model";
import type { Word } from "./vocabulary";

const sessionKey = "phrase.sessions.v1";
const bookmarkKey = "phrase.saved";
const empty: Records = { sessions: [], bookmarks: [] };

export function browserRecords(): Records {
  return {
    sessions: decode(localStorage.getItem(sessionKey) ?? "[]"),
    bookmarks: (localStorage.getItem(bookmarkKey) ?? "").split(",").filter(Boolean),
  };
}

function useLearningState() {
  // undefined means Auth has not resolved yet. Never write to guest storage in that state.
  const [owner, setOwner] = useState<string | null>();
  const [snapshot, setSnapshot] = useState<{ owner: string | null; records: Records; bank: Word[] }>();
  const [failed, setFailed] = useState(false);
  const generation = useRef(0);
  const invalidate = useCallback(() => { generation.current++; }, []);
  const activeOwner = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      activeOwner.current = null;
      const timer = setTimeout(() => setOwner(null), 0);
      return () => clearTimeout(timer);
    }
    const { data } = createClient().auth.onAuthStateChange((_, session) => {
      const id = session?.user.id ?? null;
      if (activeOwner.current !== id) {
        activeOwner.current = id;
        generation.current++;
        setSnapshot(undefined);
        setFailed(false);
        setOwner(id);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const refresh = useCallback(async (includeBank = true) => {
    if (owner === undefined || owner !== activeOwner.current) return;
    const token = ++generation.current;
    try {
      const records = owner ? await loadRecords(owner) : browserRecords();
      let bank: Word[] | undefined;
      if (includeBank && owner) bank = await loadBank(owner);
      if (includeBank && !owner && process.env.NODE_ENV === "development") {
        const response = await fetch("/api/vocabulary");
        bank = response.ok ? await response.json() : [];
      }
      if (generation.current !== token) return;
      setSnapshot(prev => ({ owner, records, bank: bank ?? (prev?.owner === owner ? prev.bank : []) }));
      setFailed(false);
    } catch {
      if (generation.current === token) setFailed(true);
    }
  }, [owner]);

  useEffect(() => {
    const reload = () => { void refresh(); };
    const storage = (event: StorageEvent) => {
      if (!owner && (!event.key || [sessionKey, bookmarkKey].includes(event.key))) reload();
    };
    const timer = setTimeout(reload, 0);
    const poll = setInterval(() => {
      if (owner && document.visibilityState === "visible") void refresh(false);
    }, 60000);
    window.addEventListener("focus", reload);
    window.addEventListener("online", reload);
    window.addEventListener("storage", storage);
    return () => {
      invalidate();
      clearTimeout(timer);
      clearInterval(poll);
      window.removeEventListener("focus", reload);
      window.removeEventListener("online", reload);
      window.removeEventListener("storage", storage);
    };
  }, [owner, refresh, invalidate]);

  const current = snapshot?.owner === owner ? snapshot : undefined;
  const records = current?.records ?? empty;

  async function save(entry: Session) {
    if (!current || activeOwner.current !== owner) throw new Error("Not ready");
    if (owner) await writeSession(owner, entry);
    else localStorage.setItem(sessionKey, JSON.stringify(mergeSessions([entry], browserRecords().sessions)));
    await refresh(false);
  }

  async function bookmark(id: string, add: boolean) {
    if (!current || activeOwner.current !== owner) throw new Error("Not ready");
    if (owner) await writeBookmark(owner, id, add);
    else {
      const ids = new Set(browserRecords().bookmarks);
      if (add) ids.add(id);
      else ids.delete(id);
      localStorage.setItem(bookmarkKey, [...ids].join(","));
    }
    await refresh(false);
  }

  return { ...records, owner, ready: !!current, failed, bank: current?.bank ?? [], refresh, save, bookmark };
}

const Context = createContext<ReturnType<typeof useLearningState> | null>(null);

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const state = useLearningState();
  return <Context.Provider key={state.owner ?? "guest"} value={state}>{children}</Context.Provider>;
}

export function useLearning() {
  const state = useContext(Context);
  if (!state) throw new Error("Missing LearningProvider");
  return state;
}
