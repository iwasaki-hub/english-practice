"use client";

import { useState } from "react";
import Link from "next/link";
import { browserRecords, useLearning } from "../_lib/learning";
import { parseSession } from "../_lib/sessions";
import type { Session } from "../_lib/session-model";
import type { Records } from "../_lib/cloud";
import { phrases } from "../_lib/phrases";

const fields = {
  words: "New Words",
  mistakes: "Common Mistakes",
  expressions: "More Natural Expressions",
  pronunciation: "Pronunciation",
};

function ImportRecords() {
  const { sessions, bookmarks, bookmark, save } = useLearning();
  const [local, setLocal] = useState<Records>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = local?.sessions.filter(item => !sessions.some(s => s.savedAt === item.savedAt)) ?? [];
  const missing = phrases.filter(p => local?.bookmarks.includes(p.id) && !bookmarks.includes(p.id));

  async function copy(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
      setMessage("Copied to your account. The device copy is unchanged.");
    } catch {
      setMessage("Could not import this record. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="my-4 rounded-xl border border-[#dde4d9] p-4 text-sm">
      <button className="min-h-11 text-brand underline" onClick={() => {
        setMessage("");
        try { setLocal(browserRecords()); }
        catch { setMessage("Could not read this browser’s data."); }
      }}>Review records saved on this device</button>
      {local && !pending.length && !missing.length && <p>No new device records to import.</p>}
      {pending.map(item => (
        <details className="py-2" key={item.savedAt}>
          <summary className="cursor-pointer">{new Date(item.savedAt).toLocaleString("en-US")}</summary>
          <pre className="my-3 whitespace-pre-wrap wrap-anywhere">{JSON.stringify(item, null, 2)}</pre>
          <button className="min-h-11 font-bold text-brand" disabled={busy} onClick={() => copy(() => save(item))}>Import this session</button>
        </details>
      ))}
      {missing.map(p => (
        <button className="min-h-11 text-brand" key={p.id} disabled={busy} onClick={() => copy(() => bookmark(p.id, true))}>Import bookmark · {p.text}</button>
      ))}
      <p role="status">{message}</p>
    </section>
  );
}

export default function LearningLog() {
  const { owner, ready, failed, refresh, sessions: history, save } = useLearning();
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<Session>();
  const [busy, setBusy] = useState(false);

  async function submit() {
    let entry: Session;
    try {
      entry = pending ?? parseSession(text);
    } catch {
      setMessage("Check the JSON summary. Copy the complete block from Katie’s reply.");
      return;
    }
    setPending(entry);
    setBusy(true);
    setMessage("Saving…");
    try {
      await save(entry);
      setText("");
      setPending(undefined);
      setMessage(owner ? "Session saved to your account." : "Session saved on this device.");
    } catch {
      setMessage("Could not confirm the save. Keep the summary here and retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto w-[92%] max-w-3xl py-8 wide:py-16">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl wide:text-4xl font-bold">Learning Log</h1>
        <Link className="font-semibold text-brand underline" href="/progress">View daily progress</Link>
      </div>
      <p>Say “Let’s wrap up” and paste the JSON summary from the chat here.</p>
      <div className="my-3 text-sm">
        {failed ? <button className="min-h-11 text-red-800 underline" onClick={() => void refresh()}>Could not refresh records. Retry</button>
          : !ready ? "Loading records…" : owner ? "Your sessions sync privately across devices signed in to this account."
          : <p>Saved only in this browser. <Link className="font-bold underline" href="/login">Log in to sync</Link></p>}
      </div>
      <textarea aria-label="Session summary" rows={5} value={text} disabled={busy} onChange={e => {
        setText(e.target.value);
        setPending(undefined);
        setMessage("");
      }} placeholder="Paste your JSON summary here" className="w-full rounded-2xl border border-[#dde4d9] bg-white p-4 font-mono text-base wide:text-sm" />
      <button className="my-3 w-full rounded-full sm:w-auto bg-brand px-6 py-3 text-white hover:bg-[#144c3a] disabled:opacity-50"
        disabled={busy || !ready || !text.trim()} onClick={submit}>{owner ? "Save to my account" : "Save on this device"}</button>
      <p role="status">{message}</p>
      {owner && ready && <ImportRecords />}
      {history.map((session, i) => (
        <details key={session.savedAt} open={i === 0} className="my-4 rounded-2xl border border-[#dde4d9] bg-white p-5 wrap-anywhere">
          <summary className="cursor-pointer font-bold">Session {history.length - i} · {new Date(session.savedAt).toLocaleDateString("en-US", { timeZone: "Asia/Tokyo" })} · {session.score === null ? "Not scored" : session.score + "/100"}</summary>
          {Object.entries(fields).map(([key, label]) => (
            <section key={key}>
              <h2 className="mt-4 font-bold text-brand">{label}</h2>
              {session[key as keyof typeof fields].map((line, j) => <p key={j}>{line}</p>)}
            </section>
          ))}
          <h2 className="mt-4 font-bold text-brand">Next Challenge</h2>
          <p>{session.challenge}</p>
        </details>
      ))}
    </main>
  );
}
