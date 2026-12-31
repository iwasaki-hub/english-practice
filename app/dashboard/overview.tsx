"use client";

import Link from "next/link";
import { ArrowRight, Check, ChevronRight, MessagesSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { useLearning } from "../_lib/learning";
import { phrases, phrasePath } from "../_lib/phrases";
import { chartDays, dailyHistory, dayKey, percent } from "../_lib/progress";

function CoffeeBreak() {
  return (
    <svg aria-hidden="true" viewBox="0 0 280 210" className="absolute right-2 bottom-2 w-[32%] max-w-72 sm:right-6 sm:bottom-5">
      <ellipse cx="139" cy="182" rx="127" ry="16" fill="#183e34" />
      <path fill="#e4efdf" d="M42 155q-33-21-20-56 33 10 20 56M44 135Q27 76 61 68q20 27-17 67M225 163q38-54 49-30-3 22-49 30" />
      <path fill="#ffc977" d="m42 128 82-15 98 25v33l-90 20-90-30z"/>
      <path fill="#fcfbf6" d="m46 134 86 25 85-17v22l-85 20-86-27z"/>
      <path fill="#20684e" d="m46 146 86 24 85-20v3l-85 20-86-24z"/>
      <path fill="none" stroke="#fcfbf6" strokeWidth="12" d="M160 79c65-23 52 48-6 40"/>
      <path fill="#fcfbf6" d="M68 72h106q-2 74-53 74T68 72"/>
      <ellipse cx="121" cy="72" rx="53" ry="14" fill="#e4efdf"/>
      <ellipse cx="121" cy="74" rx="45" ry="9" fill="#183e34"/>
      <path stroke="#e4efdf" strokeWidth="4" strokeLinecap="round" fill="none" d="M110 51c13-16-16-18-1-35m22 37c13-16-15-16 0-32"/>
      <g transform="rotate(10 209 43)">
        <path fill="#ffc977" d="M174 40a41 31 0 1 1 21 27l-20 11 6-20q-7-7-7-18"/>
        {[201,215,229].map(x => <circle key={x} cx={x} cy="41" r="4" fill="#183e34" />)}
      </g>
    </svg>
  );
}

export default function Overview() {
  const { sessions, bank, owner, ready, failed, refresh } = useLearning();
  const [today, setToday] = useState("");
  useEffect(() => {
    const update = () => setToday(dayKey(new Date()));
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);

  if (failed) return <button className="min-h-11 underline" onClick={() => void refresh()}>Couldn’t load your dashboard. Retry</button>;
  if (!today || !ready) return <p role="status">Loading your dashboard…</p>;

  const days = dailyHistory(sessions, bank);
  const week = chartDays(days, today, 7);
  const latest = days.at(-1)?.sessions.at(-1);
  const covered = days.at(-1)?.covered ?? 0;
  const phrase = phrases[(Date.parse(today) / 86400000) % phrases.length];
  const panel = "min-w-0 rounded-3xl border border-[#dde4d9] bg-white p-5 sm:p-6";
  const row = "flex min-h-14 items-center justify-between gap-2 border-t border-[#dde4d9] text-sm font-bold text-brand hover:underline";

  return (
    <>
      <section className="relative overflow-hidden rounded-3xl bg-brand p-6 text-white sm:p-9">
        <CoffeeBreak />
        <div className="relative sm:w-[64%]">
          <p className="flex items-center gap-2 text-sm font-bold text-[#e4efdf]"><MessagesSquare size={18}/> Phrase of the day · {phrase.situation}</p>
          <h2 className="mt-5 font-serif text-3xl leading-tight text-balance wide:text-5xl">“{phrase.text}”</h2>
          <p className="mt-2 max-sm:w-3/4">{phrase.hint}</p>
          <Link className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#ffc977] px-5 text-sm font-bold text-[#183e34] hover:bg-white" href={phrasePath(phrase)}>
            Start practice <ArrowRight size={18}/>
          </Link>
        </div>
      </section>
      <div className="mt-5 grid gap-5 wide:grid-cols-2">
        <section className={panel}>
          <h2 className="font-serif text-2xl font-bold">Last 7 days</h2>
          <p className="mt-1 text-sm">{week.filter(d => d.sessions.length).length} of 7 days practiced · {week.reduce((n,d) => n + d.words.length, 0)} new words</p>
          <ol className="my-6 grid grid-cols-7 text-center text-xs">
            {week.map(day => (
              <li key={day.date} aria-current={day.date === today ? "date" : undefined} className="aria-[current=date]:font-bold">
                {day.date === today ? "Today" : new Date(day.date).toLocaleDateString("en-US", {weekday:"short", timeZone:"UTC"})}
                <span className={`mx-auto mt-2 grid size-8 place-items-center rounded-full tabular-nums ${day.sessions.length ? "bg-brand text-white" : "bg-[#e4efdf]"} ${day.date === today ? "ring-2 ring-brand ring-offset-2" : ""}`}>
                  {day.sessions.length ? <Check size={17}/> : Number(day.date.slice(-2))}
                  <span className="sr-only">{day.date}, {day.sessions.length} sessions</span>
                </span>
              </li>
            ))}
          </ol>
          {bank.length > 0 && <div className="mb-4">
            <p className="flex justify-between text-sm"><span>Oxford 3000</span><b>{percent(covered, bank.length)}</b></p>
            <div role="progressbar" aria-label="Oxford 3000 coverage" aria-valuenow={covered} aria-valuemax={bank.length}
              className="my-2 h-2 overflow-hidden rounded-full bg-[#e4efdf]">
              <div className="h-full rounded-full bg-brand" style={{ width: percent(covered, bank.length) }} />
            </div>
            <p className="text-xs">{covered.toLocaleString("en-US")} of {bank.length.toLocaleString("en-US")} words covered</p>
          </div>}
          <Link className={row} href="/progress">Daily Progress <ChevronRight size={18}/></Link>
        </section>
        <section className={panel}>
          <h2 className="font-serif text-2xl font-bold">{latest ? "Last session" : "Your first session"}</h2>
          <p className="mt-1 text-sm">{latest ? new Date(latest.savedAt).toLocaleDateString("en-US", {dateStyle:"long", timeZone:"Asia/Tokyo"}) + (latest.score === null ? "" : ` · ${latest.score}/100`) : "Practice with Katie, then paste your summary into Learning Log."}</p>
          {latest?.challenge && <p className="my-4 rounded-xl bg-[#e4efdf] p-4 text-sm wrap-anywhere"><b className="mb-1 block">Next challenge</b>{latest.challenge}</p>}
          <div className="mt-4">
            <Link className={row} href="/learning-log">Learning Log <ChevronRight size={18}/></Link>
            <Link className={row} href="/new-words">New Words <ChevronRight size={18}/></Link>
            <Link className={row} href="/common-mistakes">Common Mistakes <ChevronRight size={18}/></Link>
          </div>
        </section>
      </div>
      {!owner && <p className="mt-5 text-sm"><Link href="/login" className="font-bold underline">Log in</Link> to see progress from your other devices.</p>}
    </>
  );
}
