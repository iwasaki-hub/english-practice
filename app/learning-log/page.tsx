"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { saveSession, syncSessions, useSessions } from "../_lib/sessions";

import type { Session } from "../_lib/session-model";

const fields = {
  words: "New Words",
  mistakes: "Common Mistakes",
  expressions: "More Natural Expressions",
  pronunciation: "Pronunciation",
};

export default function LearningLog() {
  const history = useSessions();
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");

  const [remote, setRemote] = useState<Session[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let mounted = true;
    syncSessions().then(records => {
      if (mounted) setRemote(current => current.length > records.length ? current : records);
    }).catch(() => {
      if (mounted) setMessage("GitHub sync unavailable. Check your local development server and GitHub CLI login.");
    });
    return () => { mounted = false; };
  }, []);

  async function publish(session: Session) {
    setBusy(true);
    setMessage("Publishing to GitHub…");
    try {
      setRemote(await syncSessions(session));
      setMessage("Published to the public GitHub repository.");
    } catch {
      setMessage("Saved locally. GitHub sync could not be confirmed. Retry from the session below.");
    } finally {
      setBusy(false);
    }
  }

  function save() {
    try {
      const entry = saveSession(text);
      setText("");
      void publish(entry);
    } catch (error) {
      setMessage(error instanceof DOMException
        ? "Storage is unavailable or full. Keep a copy of your summary."
        : "Check the JSON summary. Copy the complete block from Katie’s reply.");
    }
  }

  return (
    <main className="mx-auto w-[92%] max-w-3xl py-8 wide:py-16">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl wide:text-4xl font-bold">Learning Log</h1>
        <Link className="font-semibold text-brand underline" href="/progress">View daily progress</Link>
      </div>
      <p>Say “Let’s wrap up” and paste the JSON summary from the chat here. If needed, ask Katie to print the summary as JSON in the chat.</p>
      <p className="my-3 text-sm">Saving publishes this summary and its date to <a className="underline" href="https://github.com/iwasaki-hub/english-practice/blob/main/learning-log/sessions.json">public GitHub history</a>. Anyone can read it. Remove personal details first. A copy stays in this browser.</p>
      <textarea aria-label="Session summary" rows={5} value={text} onChange={e => setText(e.target.value)}
        placeholder="Paste your JSON summary here" className="w-full rounded-2xl border border-[#dde4d9] bg-white p-4 font-mono text-base wide:text-sm" />
      <button className="my-3 w-full rounded-full sm:w-auto bg-brand px-6 py-3 text-white hover:bg-[#144c3a] disabled:opacity-50"
        disabled={busy || !history || !text.trim()} onClick={save}>Save &amp; publish to GitHub</button>
      <p role="status">{history ? message : "Unable to read local records. Saving is disabled to protect existing data."}</p>
      {history?.map((session, i) => (
        <details key={session.savedAt} open={i === 0} className="my-4 rounded-2xl border border-[#dde4d9] bg-white p-5 wrap-anywhere">
          <summary className="cursor-pointer font-bold">Session {history.length - i} · {new Date(session.savedAt).toLocaleDateString("en-US")} · {session.score === null ? "Not scored" : session.score + "/100"}</summary>
          {Object.entries(fields).map(([key, label]) => (
            <section key={key}>
              <h2 className="mt-4 font-bold text-brand">{label}</h2>
              {session[key as keyof typeof fields].map((line, j) => <p key={j}>{line}</p>)}
            </section>
          ))}
          <h2 className="mt-4 font-bold text-brand">Next Challenge</h2>
          <p>{session.challenge}</p>
          {remote.some(item => JSON.stringify(item) === JSON.stringify(session)) ? (
            <p className="mt-4 text-sm text-brand">Published on GitHub</p>
          ) : (
            <button className="mt-4 rounded-xl border px-3 py-2 text-sm" disabled={busy}
              onClick={() => publish(session)}>Publish this session publicly</button>
          )}
        </details>
      ))}
    </main>
  );
}
