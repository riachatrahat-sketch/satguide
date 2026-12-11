"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface Initial { fullName: string; targetScore: string; testDate: string; timeZone: string; marketingOptIn: boolean }

export default function SettingsForm({ userId, initial }: { userId: string; initial: Initial }) {
  const [f, setF] = useState(initial);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const target = f.targetScore ? Number(f.targetScore) : null;
    if (target !== null && (!Number.isFinite(target) || target < 400 || target > 1600)) {
      setMsg("Target score must be between 400 and 1600.");
      return;
    }
    setBusy(true);
    const { error } = await createClient()
      .from("profiles")
      .update({
        full_name: f.fullName.trim() || null,
        target_score: target,
        test_date: f.testDate || null,
        time_zone: f.timeZone.trim() || null,
        marketing_opt_in: f.marketingOptIn,
      })
      .eq("id", userId);
    setMsg(error ? "Could not save. Please try again." : "Saved.");
    setBusy(false);
  }

  const input = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2";
  return (
    <form onSubmit={save} className="mt-6 space-y-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
      <label className="block text-sm font-medium">Name
        <input className={input} value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">Target score
          <input type="number" min={400} max={1600} step={10} className={input} value={f.targetScore}
            onChange={(e) => setF({ ...f, targetScore: e.target.value })} />
        </label>
        <label className="block text-sm font-medium">Test date
          <input type="date" className={input} value={f.testDate} onChange={(e) => setF({ ...f, testDate: e.target.value })} />
        </label>
      </div>
      <label className="block text-sm font-medium">Time zone
        <input className={input} placeholder="e.g. Asia/Dhaka" value={f.timeZone} onChange={(e) => setF({ ...f, timeZone: e.target.value })} />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={f.marketingOptIn} onChange={(e) => setF({ ...f, marketingOptIn: e.target.checked })} />
        <span>Email me study tips and progress updates (you can turn this off any time).</span>
      </label>
      {msg && <p className={`text-sm ${msg === "Saved." ? "text-green-700" : "text-red-600"}`} role="status">{msg}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-brand py-2 font-semibold text-white disabled:opacity-60">
        {busy ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
