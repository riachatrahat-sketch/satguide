"use client";

import { useEffect, useState } from "react";

interface Defaults { name: string; email: string; targetScore: string; testDate: string; timeZone: string; notes?: string }

export default function TutorForm({ defaults, sessionId }: { defaults: Defaults; sessionId?: string }) {
  const [f, setF] = useState({ ...defaults, budget: "", provider: "either", notes: defaults.notes ?? "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!defaults.timeZone) setF((x) => ({ ...x, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }));
  }, [defaults.timeZone]);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setError(null);
    const res = await fetch("/api/tutor-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, sessionId }),
    });
    if (res.ok) setState("done");
    else { setState("idle"); setError((await res.json().catch(() => null))?.error ?? "Something went wrong."); }
  }

  if (state === "done") {
    return (
      <div className="mt-6 rounded-2xl bg-green-50 p-6 ring-1 ring-green-200">
        <p className="text-lg font-bold text-green-800">Request received 🎉</p>
        <p className="mt-1 text-sm text-slate-700">We will email you soon to match you with a tutor.</p>
      </div>
    );
  }

  const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2";
  return (
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
      <label className="block text-sm font-medium">Name
        <input required className={input} value={f.name} onChange={set("name")} />
      </label>
      <label className="block text-sm font-medium">Email
        <input required type="email" className={input} value={f.email} onChange={set("email")} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">Target score
          <input type="number" min={400} max={1600} step={10} placeholder="e.g. 1400" className={input} value={f.targetScore} onChange={set("targetScore")} />
        </label>
        <label className="block text-sm font-medium">Test date
          <input type="date" className={input} value={f.testDate} onChange={set("testDate")} />
        </label>
      </div>
      <label className="block text-sm font-medium">Time zone
        <input className={input} value={f.timeZone} onChange={set("timeZone")} />
      </label>
      <label className="block text-sm font-medium">Budget (per hour, optional)
        <input className={input} placeholder="e.g. $20–30" value={f.budget} onChange={set("budget")} />
      </label>
      <label className="block text-sm font-medium">Preferred provider
        <select className={input} value={f.provider} onChange={set("provider")}>
          <option value="either">No preference</option>
          <option value="managed_tutors">Managed Tutors</option>
          <option value="afterbell">Afterbell Academy</option>
        </select>
      </label>
      <label className="block text-sm font-medium">Anything else? (optional)
        <textarea className={input} rows={3} value={f.notes} onChange={set("notes")} />
      </label>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button disabled={state === "sending"} className="w-full rounded-lg bg-brand py-2 font-semibold text-white disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Request a tutor"}
      </button>
    </form>
  );
}
