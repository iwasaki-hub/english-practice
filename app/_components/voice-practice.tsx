"use client";

import { AudioLines, ExternalLink, X } from "lucide-react";
import { useRef, useState } from "react";
import { reviewPrompt, useSessions } from "../_lib/sessions";
import type { Phrase } from "../_lib/phrases";
import { useVocabulary } from "../_lib/use-vocabulary";
import { pickWords } from "../_lib/vocabulary";

export default function VoicePractice({ phrase, lesson }: { phrase: Phrase; lesson?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState("");
  const history = useSessions();
  const [includeNotes, setIncludeNotes] = useState(false);
  const { count, total, pool } = useVocabulary();
  const [words, setWords] = useState<string[]>([]);
  const targets = words.length ? "Candidate headwords for this session: " + words.join(", ") : "";
  const link = "https://raw.githubusercontent.com/iwasaki-hub/english-practice/main/prompts/" + phrase.situation.toLowerCase() + ".md";
  const instructions = lesson ? [
    lesson,
    "The practice phrase is “" + phrase.text + "”. Offer a fresh way to express the same idea in context.",
  ] : [
    "https://github.com/iwasaki-hub/english-practice",
    "You’re Katie, a cheerful 25-year-old woman from the United States. We’re friends who often go to cafés together. Use English only, including corrections, pronunciation coaching, explanations, and follow-up questions. Even if I speak Japanese, reply in English. If I seem confused, use simpler English and give an example. Speak in casual American English at a slightly slower pace than typical everyday conversation. Keep your rhythm and intonation natural and your feedback warm and friendly.",
    "Open with one friendly question about everyday life, like how my day is going. Wait for my reply without mentioning categories yet.",
    "Respond to my answer and finish any needed correction and pronunciation practice. Then ask which category I’d like to practice: Everyday, Airport, Restaurant, or Morning. Wait for my choice before starting the role-play. Take one turn at a time.",
    "Keep the conversation at CEFR B1–B2. After I choose, take a realistic role for the situation, such as an airline agent or restaurant server. Stay in character except when coaching me.",
    "If I can’t find the words, suggest two or three short English sentences I could say, then wait for me to choose or adapt one.",
    "Work my previous corrections naturally into the conversation. Occasionally revisit older New Words and Common Mistakes when relevant. Use only available notes, and never invent a learning history.",
    "Use the Oxford 3000 as your main vocabulary source. Vary the opening, situation details, questions and expressions each session. Aim for 3–5 fresh, useful expressions based on different headwords, giving priority to supplied candidates that fit the scene. Introduce them one at a time in natural dialogue. Use familiar words in new combinations too. Avoid repeating previous examples except for deliberate review. If no candidates are provided, use varied likely Oxford 3000 words without claiming verified coverage.",
    "In the Learning Log words array, record only vocabulary actually practiced, one string per headword in the format “headword — expression — meaning — example”. Use the exact supplied headword spelling, even when the spoken form was inflected. Leave unused candidates out.",
    "If I choose " + phrase.situation + ", vary how we express “" + phrase.text + "”.",
    "If my wording is incorrect or could sound more natural, give me one improved version before responding to what I said. Briefly explain the change, then ask me to repeat it aloud and wait.",
    "Listen to my repetition. If you hear a pronunciation mistake, model the tricky sound or stress, ask me to try again, and wait. Resume the conversation only after this practice. If you cannot hear me, say so instead of guessing.",
    "If my wording already sounds natural, continue the conversation without a correction.",
    "If I pause briefly and seem stuck, ask one short follow-up question about the current topic. During repetition practice, offer to model the phrase again instead of moving on.",
    "When I say “Let’s wrap up” or otherwise ask to end the session, stop the role-play and give a concise English review with all six headings. Use only evidence from this session. If there is nothing to report, say so.",
    "1. New Words: Review vocabulary we practiced with a short definition and example.",
    "2. Common Mistakes: Pair my actual mistakes with corrections and briefly explain why.",
    "3. More Natural Expressions: Suggest conversational alternatives to what I said.",
    "4. Pronunciation: Highlight sounds or stress to practice only if you heard my voice. Otherwise say you couldn’t assess pronunciation.",
    "5. Conversation Score: Give an informal score out of 100 and briefly explain it using clarity, accuracy, and fluency. If there is too little evidence, say so instead of guessing.",
    "6. Next Challenge: Give me one specific exercise based on this conversation.",
    "After the six headings, include one JSON code block in the chat for my Learning Log. Do not read the JSON aloud. Use this exact structure: {\"words\":[],\"mistakes\":[],\"expressions\":[],\"pronunciation\":[],\"score\":null,\"challenge\":\"\"}. Fill the arrays with short strings (up to 20 per array, 500 characters each), including meanings or corrections where appropriate. Use an integer score from 0 to 100 or null, and one short challenge. This summary may be public. Omit personal details. Do not claim to have saved it.",
  ];
  const prompt = [
    ...instructions,
    targets,
    includeNotes && history ? reviewPrompt(history) : "",
  ].filter(Boolean).join("\n");

  const lessonMessage = "Please read this lesson and start as Katie.\n" + link + "\n" + targets;

  async function copy(content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setStatus(content === link ? "Category link copied." : "Copied. Paste the prompt into ChatGPT.");
    } catch {
      if (content === lessonMessage) {
        setStatus("Copy the full prompt below to include the words.");
        input.current?.select();
        return;
      }
      if (content === link) {
        setStatus("Copy the category link manually from the link above.");
        return;
      }
      input.current?.select();
      setStatus("Copy the selected text manually.");
    }
  }

  return (
    <>
      <button
        className="mx-auto mt-4 min-h-12 w-full max-w-sm rounded-full border border-brand px-3 py-3 text-sm text-brand wide:mt-6 wide:w-auto wide:border-transparent"
        aria-haspopup="dialog"
        onClick={() => {
          setStatus("");
          setWords(previous => pickWords(pool, previous));
          dialog.current?.showModal();
        }}
      >
        <AudioLines size={20} /> Practice with ChatGPT Voice
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="voice-title"
        className="practice-sheet sm:max-w-lg"
      >
        <button className="float-right -mt-2 -mr-2 size-11 rounded-full" aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2 id="voice-title" className="text-lg font-bold sm:text-xl">Practice with ChatGPT Voice</h2>
        <p className="my-4 text-sm">
          {lesson && "The link alone skips vocabulary. "}
          Paste the prompt into ChatGPT and select Voice. The full prompt includes your phrase, vocabulary and selected notes.
        </p>
        {total > 0 && (
          <div className="mb-4 rounded-xl bg-[#fcfbf6] p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>Oxford 3000 · {count} / {total} logged</strong>
              <button className="rounded-lg px-2 py-1 text-brand" onClick={() => {
                setWords(previous => pickWords(pool, previous));
                setStatus("");
              }}>New selection</button>
            </div>
            <p className="mt-2">{words.length ? words.join(", ") : "Choose a new selection to load words."}</p>
          </div>
        )}
        {lesson && (
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-brand">
            <a href={link} target="_blank" rel="noopener noreferrer" className="underline">
              {phrase.situation} lesson
            </a>
            <button className="rounded-full border px-4 py-2" onClick={() => copy(link)}>
              Copy category link
            </button>
            {targets && (
              <button className="rounded-full border px-4 py-2" onClick={() => copy(lessonMessage)}>
                Copy lesson + words
              </button>
            )}
          </div>
        )}
        {history && history.length > 0 && (
          <label className="mb-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={includeNotes} onChange={event => {
              setIncludeNotes(event.target.checked);
              setStatus("");
            }} />
            Include selected words and corrections from my Learning Log in the prompt
          </label>
        )}
        <textarea
          ref={input}
          aria-label="Practice prompt"
          className="block h-32 w-full rounded-xl bg-[#e4efdf] p-3 text-base sm:h-44 sm:text-sm"
          rows={8}
          readOnly
          value={prompt}
        />
        <div className="sticky bottom-0 mt-3 flex flex-wrap items-center justify-between gap-2 bg-white py-2 text-sm">
          <button className="rounded-full bg-brand px-3 sm:px-5 py-3 text-white hover:bg-[#144c3a]" onClick={() => copy(prompt)}>
            Copy prompt
          </button>
          <a className="flex items-center gap-2 font-semibold text-brand underline" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
            Open ChatGPT <ExternalLink size={16} />
          </a>
        </div>
        <p className="text-sm" role="status">{status}</p>
      </dialog>
    </>
  );
}
