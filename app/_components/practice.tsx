"use client";

import { ArrowLeft, ArrowRight, Bookmark, Sun, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLearning } from "../_lib/learning";
import { phrasePath, phrasesFor, type Phrase } from "../_lib/phrases";
import VoicePractice from "./voice-practice";
import { useRouter } from "next/navigation";

type Props = { phrase: Phrase };

export default function Practice({ phrase, lesson }: Props & { lesson?: string }) {
  const router = useRouter();
  const group = phrasesFor(phrase.situation);
  const start = useRef<{ x: number; y: number } | null>(null);

  function change(next: Phrase) {
    router.replace(phrasePath(next), { scroll: false });
  }

  function step(offset: number) {
    const position = group.findIndex(item => item.id === phrase.id);
    change(group[(position + offset + group.length) % group.length]);
  }

  return (
    <main className="mx-auto mt-3 mb-5 w-[92%] max-w-[960px] wide:my-[clamp(24px,5vh,90px)]">
      <div
        className="touch-pan-y touch-pinch-zoom"
        onTouchStart={({ touches }) => {
          start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={({ changedTouches }) => {
          if (!start.current) return;
          const dx = changedTouches[0].clientX - start.current.x;
          const dy = changedTouches[0].clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
        }}
      >
        <PhraseCard key={phrase.id} phrase={phrase} />
      </div>
      <PhraseNavigation phrase={phrase} group={group} step={step} change={change} />
      <VoicePractice phrase={phrase} lesson={lesson} />
    </main>
  );
}

function PhraseCard({ phrase }: Props) {
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const { bookmarks, bookmark, ready } = useLearning();
  const active = bookmarks.includes(phrase.id);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setPending(true);
    try {
      await bookmark(phrase.id, !active);
      setError("");
    } catch {
      setError("Unable to update your saved phrases. Please retry.");
    } finally {
      setPending(false);
    }
  }

  function listen() {
    const fail = () => setError("Unable to play audio. Check your browser settings.");
    if (!window.speechSynthesis) return fail();
    setError("");
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(phrase.text);
    voice.lang = "en-US";
    voice.rate = 0.85;
    voice.onerror = e => {
      if (!["interrupted", "canceled"].includes(e.error)) fail();
    };
    speechSynthesis.speak(voice);
  }

  return (
    <article className="relative rounded-3xl bg-[#e4efdf] bg-[url(/break.svg)] bg-size-[auto_clamp(64px,calc(45svh_-_163px),190px)] bg-position-[center_bottom_12px] bg-no-repeat px-4 pt-4 pb-[calc(clamp(64px,calc(45svh_-_163px),190px)+20px)] text-center wide:rounded-[34px] wide:bg-size-[38%] wide:bg-position-[right_8%_center] wide:px-[7.5%] wide:py-[clamp(44px,7vh,84px)] wide:text-left">
      <button className="circle-button absolute top-4 right-3 size-11 text-[#28664f] wide:top-[26px] wide:right-[26px] wide:size-12" aria-label="Save phrase" disabled={pending || !ready} aria-pressed={active} onClick={toggle}>
        <Bookmark size={22} fill={active ? "currentColor" : "none"} />
      </button>
      <h1 className="flex min-h-11 items-center justify-start gap-2 pr-10 text-sm font-bold tracking-wide text-[#39725a] wide:min-h-0 wide:pr-0 wide:text-base"><Sun />{phrase.situation} English</h1>
      <div aria-live="polite" className="wide:max-w-[53%]">
        <h2 className="mt-4 mb-2 font-serif text-balance text-[clamp(30px,9vw,50px)] leading-[normal] font-bold tracking-[-0.045em] wide:mt-9 wide:text-[clamp(40px,5.4vw,66px)] lg:text-[clamp(40px,calc(5.4vw-13px),66px)]" lang="en">{phrase.text}</h2>
        <p className="wide:text-lg">{phrase.hint}</p>
      </div>
      <button className="mx-auto mt-5 rounded-full bg-brand px-6 py-[13px] text-sm text-white hover:bg-[#144c3a] wide:mx-0 wide:mt-11 wide:px-7 wide:py-4 wide:text-base" onClick={listen}>
        <Volume2 size={22} />Listen
      </button>
      {error && <small className="mt-2.5 block" role="alert">{error}</small>}
    </article>
  );
}

function PhraseNavigation({ phrase, group, step, change }: Props & {
  group: Phrase[];
  step: (offset: number) => void;
  change: (next: Phrase) => void;
}) {

  return (
    <nav className="mt-4 flex items-center justify-center wide:mt-9" aria-label="Phrase navigation">
      <button className="circle-button mr-1 shrink-0 wide:mr-6" aria-label="Previous phrase" onClick={() => step(-1)}><ArrowLeft /></button>
      {group.map((item, position) => (
        <button className="group h-11 w-11 min-w-0 wide:w-[26px] rounded-full hover:bg-[#d6e7d2]" key={item.id}
           aria-label={"Phrase " + (position + 1)} aria-current={phrase.id === item.id} onClick={() => change(item)}>
          <span className="size-[9px] rounded-full bg-[#ced8ce] group-aria-[current=true]:bg-brand" />
        </button>
      ))}
      <button className="circle-button ml-1 shrink-0 wide:ml-6" aria-label="Next phrase" onClick={() => step(1)}><ArrowRight /></button>
    </nav>
  );
}
