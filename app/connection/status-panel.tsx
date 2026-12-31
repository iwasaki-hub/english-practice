"use client";

import { useEffect, useState } from "react";
import { CircleCheck, CircleAlert, Globe, Server, RefreshCw } from "lucide-react";
import { getSupabaseConfig } from "../_lib/supabase/config";

const checks = [
  {
    label: "Browser",
    service: "Supabase Auth",
    icon: Globe,
    async run(signal: AbortSignal) {
      const { url, key } = getSupabaseConfig();
      const response = await fetch(url + "/auth/v1/settings", {
        headers: { apikey: key }, signal, cache: "no-store",
      });
      return response.ok && Boolean((await response.json()).external);
    },
  },
  {
    label: "App server",
    service: "Supabase Storage",
    icon: Server,
    async run(signal: AbortSignal) {
      const response = await fetch("/api/connection", { signal, cache: "no-store" });
      return response.ok && (await response.json()).ok === true;
    },
  },
];

type Result = { status: "Connected" | "Failed" | "Timed out"; ms: number };

export default function StatusPanel() {
  const [attempt, setAttempt] = useState(0);
  const [report, setReport] = useState<{ results: Result[]; time: string }>();

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]);
    async function measure(check: typeof checks[number]): Promise<Result> {
      const start = performance.now();
      let status: Result["status"];
      try {
        status = await check.run(signal) ? "Connected" : "Failed";
      } catch {
        status = signal.aborted ? "Timed out" : "Failed";
      }
      return { status, ms: Math.round(performance.now() - start) };
    }
    Promise.all(checks.map(measure)).then(results => {
      if (!controller.signal.aborted) {
        setReport({ results, time: new Date().toLocaleTimeString("en-US") });
      }
    });
    return () => controller.abort();
  }, [attempt]);

  const connected = report?.results.filter(item => item.status === "Connected").length;
  const ok = connected === checks.length;
  const Icon = !report ? RefreshCw : ok ? CircleCheck : CircleAlert;
  const title = !report ? "Checking…" : ok ? "Connected" : connected ? "Partially connected" : "Connection failed";

  return (
    <section aria-label="Supabase connection">
      <div className={report && !ok ? "rounded-3xl bg-amber-50 p-6 text-amber-950" : "rounded-3xl bg-[#e4efdf] p-6 text-brand"}>
        <div className="flex items-center gap-4" role="status">
          <Icon size={36} className={report ? "shrink-0" : "shrink-0 motion-safe:animate-spin"} />
          <div>
            <h2 className="text-sm font-semibold">Supabase</h2>
            <p className="text-2xl font-bold">{title}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm">{report ? "Checked at " + report.time : "Testing both connections…"}</span>
          <button className="min-h-11 rounded-full bg-brand px-5 text-sm text-white hover:bg-[#144c3a] disabled:opacity-60"
            disabled={!report} onClick={() => { setReport(undefined); setAttempt(n => n + 1); }}>
            <RefreshCw size={16} /> Check again
          </button>
        </div>
      </div>
      <ul className="mt-5 divide-y divide-[#dde4d9] rounded-3xl border border-[#dde4d9] bg-white px-4 sm:px-6">
        {checks.map(({ label, service, icon: PathIcon }, i) => {
          const result = report?.results[i];
          return (
            <li key={label} className="flex items-center gap-3 py-5 text-sm">
              <PathIcon size={21} className="shrink-0 text-brand" />
              <div><h3 className="font-semibold">{label}</h3><p>{service}</p></div>
              <div className="ml-auto text-right">
                <p className={result && result.status !== "Connected" ? "font-bold text-red-800" : "font-bold text-brand"}>
                  {result?.status ?? "Checking…"}
                </p>
                {result && <p className="tabular-nums">{result.ms.toLocaleString("en-US")} ms</p>}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-[#526c60]">Times include the round trip from this device.</p>
      {report && !ok && <p className="mt-3 text-sm">Check your network and retry. If the issue persists, verify the Supabase project and environment settings.</p>}
    </section>
  );
}
