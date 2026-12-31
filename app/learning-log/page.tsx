"use client";

import { useState } from "react";
import { saveSession, useSessions } from "../_lib/sessions";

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

  function save() {
    try {
      saveSession(text);
      setText("");
      setMessage("Session saved in this browser.");
    } catch (error) {
      setMessage(error instanceof DOMException
        ? "Storage is unavailable or full. Keep a copy of your summary."
        : "Check the JSON summary. Copy the complete block from Katie’s reply.");
    }
  }

  return (
    <main className="mx-auto w-[92%] max-w-3xl py-8 wide:py-16">
      <h1 className="mb-4 font-serif text-4xl font-bold">Learning Log</h1>
      <p>Say “Let’s wrap up” and paste the JSON summary from the chat here. If needed, ask Katie to print the summary as JSON in the chat.</p>
      <p className="my-3 text-sm">Saved only in this browser. Clearing site data removes your history.</p>
      <textarea aria-label="Session summary" rows={5} value={text} onChange={e => setText(e.target.value)}
        placeholder="Paste your JSON summary here" className="w-full rounded-2xl border border-[#dde4d9] bg-white p-4 font-mono text-sm" />
      <button className="my-3 rounded-full bg-brand px-6 py-3 text-white hover:bg-[#144c3a] disabled:opacity-50"
        disabled={!history || !text.trim()} onClick={save}>Save session</button>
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
        </details>
      ))}
    </main>
  );
}
