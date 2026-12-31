"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { chartDays, dailyHistory, dayKey, percent, type Day } from "../_lib/progress";
import { useVocabulary } from "../_lib/use-vocabulary";
import { syncSessions } from "../_lib/sessions";

function dateLabel(key: string, long = false) {
  return new Date(key).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: long ? "numeric" : undefined, timeZone: "UTC",
  });
}

function Trend({ days, total, today }: { days: Day[]; total: number; today: string }) {
  const [length, setLength] = useState(7);
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<number>();
  const end = new Date(Date.parse(today) - offset * 86400000).toISOString().slice(0, 10);
  const series = chartDays(days, end, length);
  const active = selected ?? length - 1;
  const day = series[active];
  const peak = series[length - 1].covered * 100 / total;
  const scale = [0.2, 0.4, 1, 2, 4, 8, 12, 20, 40, 60, 80, 100].find(n => n >= peak) ?? 100;
  const ceiling = scale * total / 100;
  const x = (i: number) => (i + 0.5) * 100 / length;
  const y = (value: number) => 95 - value / ceiling * 90;
  const points = series.map((item, i) => x(i) + "," + y(item.covered)).join(" ");

  function move(n: number) {
    setSelected(undefined);
    setOffset(n);
  }

  return (
    <section className="min-w-0 rounded-3xl border border-[#dde4d9] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">Vocabulary coverage</h2>
        <div className="flex rounded-full bg-[#f2f5ee] p-1">
          {[7, 30].map(n => (
            <button key={n} aria-pressed={length === n}
              className="min-h-11 rounded-full px-4 text-sm aria-pressed:bg-brand aria-pressed:text-white"
              onClick={() => { move(0); setLength(n); }}>
              {n} days
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm tabular-nums" aria-live="polite">
        {dateLabel(day.date, true)} · <b>{percent(day.covered, total)}</b> · {day.covered} words
      </p>
      <div className="relative mt-4 ml-14 h-40">
        {[0, 1, 2, 3, 4].map(tick => (
          <div key={tick} className="absolute w-full border-t border-dashed border-[#dce4da]" style={{ top: y(ceiling * tick / 4) + "%" }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-xs text-[#526c60]">{percent(ceiling * tick / 4, total)}</span>
          </div>
        ))}
        <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points={x(0) + ",95 " + points + " " + x(length - 1) + ",95"} fill="#e4efdf" />
          <polyline points={points} fill="none" stroke="#20684e" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="absolute inset-0 rounded-sm focus-within:ring-2 focus-within:ring-brand">
          {series.map((item, i) => (
            <span key={item.date} style={{ top: y(item.covered) + "%", left: x(i) + "%" }}
              className={"absolute -translate-1/2 rounded-full " + (i === active
                ? "size-3 bg-brand ring-4 ring-[#b6d7be]"
                : length === 7 ? "size-2 border-2 border-brand bg-white" : "size-1 bg-brand")} />
          ))}
          <input type="range" min={0} max={length - 1} value={active}
            aria-label="Choose a day on the chart"
            aria-valuetext={dateLabel(day.date, true) + ", " + percent(day.covered, total)}
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            onChange={event => setSelected(event.target.valueAsNumber)} />
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs">
        <button className="size-11 rounded-full disabled:opacity-30" aria-label="Earlier days"
          disabled={!days.length || series[0].date <= days[0].date} onClick={() => move(offset + length)}>
          <ChevronLeft size={17} />
        </button>
        {dateLabel(series[0].date)} – {dateLabel(end, true)}
        <button className="size-11 rounded-full disabled:opacity-30" aria-label="Later days"
          disabled={!offset} onClick={() => move(offset - length)}>
          <ChevronRight size={17} />
        </button>
      </div>
    </section>
  );
}

function DailyRecord({ day, total }: { day: Day; total: number }) {
  return (
    <details className="group rounded-2xl border border-[#dde4d9] bg-white p-5">
      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <div className="flex items-center gap-3">
          <CalendarDays size={18} className="text-brand" />
          <h3 className="font-bold">{dateLabel(day.date, true)}</h3>
          <span className="ml-auto font-bold text-brand">{percent(day.covered, total)}</span>
          <ChevronDown size={18} className="group-open:rotate-180" />
        </div>
        <p className="my-3 text-sm text-[#526c60]">
          {day.sessions.length} {day.sessions.length === 1 ? "session" : "sessions"} · {day.words.length} new {day.words.length === 1 ? "word" : "words"}
          {total > 0 && " · " + day.words.filter(word => word.level).length + " from the list"}
        </p>
        <div className="flex flex-wrap gap-2">
          {day.words.map(word => (
            <span key={word.text} className={"rounded-lg px-3 py-1 text-sm wrap-anywhere " + (word.level ? "bg-[#e4efdf]" : "bg-[#f5f1e8]")}>
              {word.text}
            </span>
          ))}
        </div>
      </summary>
      <div className="mt-4 space-y-3 border-t border-[#dde4d9] pt-4 text-sm wrap-anywhere">
        {day.words.map(word => <p key={word.text}><b>{word.level}</b> {word.note}</p>)}
        {day.sessions.map((session, i) => (
          <p key={i}><b>Session {i + 1}{session.score !== null && " · " + session.score + "/100"}</b> — {session.challenge}</p>
        ))}
      </div>
    </details>
  );
}

export default function Dashboard() {
  const { history, bank, count, total } = useVocabulary();
  const [today, setToday] = useState("");
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setToday(dayKey(new Date()));
    update();
    const timer = setInterval(update, 60000);
    if (process.env.NODE_ENV === "development") {
      syncSessions().catch(() => setOffline(true));
    }
    return () => clearInterval(timer);
  }, []);

  if (!today) return <p>Loading your progress…</p>;
  if (!history) return <p>Could not read your saved sessions.</p>;
  const days = dailyHistory(history, bank);

  return (
    <>
      {offline && <p role="status" className="mb-4 text-sm">GitHub is unavailable. Showing saved data.</p>}
      {total ? (
        <div className="grid gap-5 wide:grid-cols-[minmax(220px,29%)_1fr]">
          <section className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 rounded-3xl bg-[#e4efdf] p-4 wide:flex wide:flex-col wide:justify-center wide:gap-3 wide:p-5">
            <h2 className="col-start-2 font-bold">Oxford 3000</h2>
            <div className="relative col-start-1 row-span-3 row-start-1 grid size-24 place-items-center sm:size-32 wide:size-40">
              <svg viewBox="0 0 120 120" className="absolute size-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="53" fill="none" stroke="#fff" strokeWidth="10" />
                <circle cx="60" cy="60" r="53" fill="none" stroke="#20684e" strokeWidth="10" pathLength="100" strokeDasharray={100 * count / total + " 100"} />
              </svg>
              <strong className="text-lg tracking-tight sm:text-2xl wide:text-3xl">{percent(count, total)}</strong>
            </div>
            <p className="text-sm wide:text-base"><b>{count.toLocaleString("en-US")}</b> / {total.toLocaleString("en-US")} words logged</p>
            <p className="text-sm">{(total - count).toLocaleString("en-US")} remaining</p>
          </section>
          <Trend days={days} today={today} total={total} />
        </div>
      ) : <p className="rounded-xl bg-[#e4efdf] p-4">Coverage requires the local Oxford 3000 word list. <Link className="underline" href="https://github.com/iwasaki-hub/english-practice#vocabulary-practice">Setup instructions</Link></p>}
      <div className="mt-9 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl font-bold">Study days ({days.length})</h2>
        <Link href="/learning-log" className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-[#144c3a]">Open Learning Log</Link>
      </div>
      <p className="mb-4 text-sm text-[#526c60]">Grouped by save date in Japan. Each word appears on its first day only. Green labels count toward coverage.</p>
      <div className="space-y-3">
        {days.length === 0 && <p className="rounded-2xl border border-dashed border-[#b5c7b5] p-7 text-center">Save your first summary in Learning Log to see your new words here.</p>}
        {days.reverse().map(day => <DailyRecord key={day.date} day={day} total={total} />)}
      </div>
    </>
  );
}
