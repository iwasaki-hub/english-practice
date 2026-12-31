"use client";

import { ArrowLeft, ArrowRight, Bookmark, Sun, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toggleBookmark, useBookmarks } from "../_lib/bookmarks";
import { phrasePath, phrasesFor, type Phrase } from "../_lib/phrases";
import VoicePractice from "./voice-practice";
import { useRouter } from "next/navigation";

type Props = { phrase: Phrase };

export default function Practice({ phrase, lesson }: Props & { lesson?: string }) {
  return (
    <main className="mx-auto my-[22px] w-[92%] max-w-[960px] wide:my-[clamp(45px,10vh,125px)]">
      <PhraseCard key={phrase.id} phrase={phrase} />
      <PhraseNavigation phrase={phrase} />
      <VoicePractice phrase={phrase} lesson={lesson} />
    </main>
  );
}

function PhraseCard({ phrase }: Props) {
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const active = useBookmarks().some(item => item.id === phrase.id);
  const [error, setError] = useState("");

  function toggle() {
    try {
      toggleBookmark(phrase.id);
      setError("");
    } catch {
      setError("Unable to save phrases in this browser.");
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
    <article className="relative rounded-3xl bg-[#e4efdf] bg-[url(/break.svg)] bg-size-[220px] bg-position-[center_bottom_22px] bg-no-repeat px-2 pt-11 pb-[238px] text-center wide:rounded-[34px] wide:bg-size-[38%] wide:bg-position-[right_8%_center] wide:px-[7.5%] wide:py-[84px] wide:text-left">
      <button className="circle-button absolute top-3.5 right-3.5 size-[38px] text-[#28664f] wide:top-[26px] wide:right-[26px] wide:size-12" aria-label="Save phrase" aria-pressed={active} onClick={toggle}>
        <Bookmark size={22} fill={active ? "currentColor" : "none"} />
      </button>
      <h1 className="flex items-center justify-center gap-[9px] text-sm font-bold tracking-[1px] text-[#39725a] wide:justify-start wide:text-base"><Sun />{phrase.situation} English</h1>
      <div aria-live="polite" className="wide:max-w-[53%]">
        <h2 className="mt-[26px] mb-3 font-serif text-balance text-[clamp(30px,9vw,50px)] leading-[normal] font-bold tracking-[-0.045em] wide:mt-9 wide:text-[clamp(40px,5.4vw,66px)] lg:text-[clamp(40px,calc(5.4vw-13px),66px)]" lang="en">{phrase.text}</h2>
        <p className="wide:text-lg">{phrase.hint}</p>
      </div>
      <button className="mx-auto mt-[26px] rounded-full bg-brand px-6 py-[13px] text-sm text-white hover:bg-[#144c3a] wide:mx-0 wide:mt-11 wide:px-7 wide:py-4 wide:text-base" onClick={listen}>
        <Volume2 size={22} />Listen
      </button>
      {error && <small className="mt-2.5 block" role="alert">{error}</small>}
    </article>
  );
}

function PhraseNavigation({ phrase }: Props) {
  const router = useRouter();
  function change(next: Phrase) {
    router.replace(phrasePath(next), { scroll: false });
  }

  const group = phrasesFor(phrase.situation);

  function step(offset: number) {
    const position = group.findIndex(item => item.id === phrase.id);
    change(group[(position + offset + group.length) % group.length]);
  }

  return (
    <nav className="mt-[22px] flex items-center justify-center wide:mt-9" aria-label="Phrase navigation">
      <button className="circle-button mr-6" aria-label="Previous phrase" onClick={() => step(-1)}><ArrowLeft /></button>
      {group.map((item, position) => (
        <button className="group h-10 w-[21px] rounded-full hover:bg-[#d6e7d2]" key={item.id}
           aria-label={"Phrase " + (position + 1)} aria-current={phrase.id === item.id} onClick={() => change(item)}>
          <span className="size-[9px] rounded-full bg-[#ced8ce] group-aria-[current=true]:bg-brand" />
        </button>
      ))}
      <button className="circle-button ml-6" aria-label="Next phrase" onClick={() => step(1)}><ArrowRight /></button>
    </nav>
  );
}
