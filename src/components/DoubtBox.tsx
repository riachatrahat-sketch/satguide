"use client";

import { useState } from "react";
import Link from "next/link";

export default function DoubtBox({ questionId }: { questionId: string }) {
  const [msg, setMsg] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "limit" | "off" | "error">("idle");

  async function ask() {
    if (!msg.trim()) return;
    setState("busy");
    const res = await fetch("/api/doubt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, message: msg }),
    });
    if (res.ok) { setReply((await res.json()).reply); setState("idle"); }
    else if (res.status === 402) setState("limit");
    else if (res.status === 503) setState("off");
    else setState("error");
  }

  if (state === "off") return null; // AI not set up yet: hide the box

  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <p className="font-semibold">Still confused? Ask the AI tutor</p>
      <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={2} maxLength={500}
        placeholder="What part is unclear?" className="mt-2 w-full rounded-lg border border-slate-300 p-2 text-sm" />
      <button onClick={ask} disabled={state === "busy" || !msg.trim()}
        className="mt-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {state === "busy" ? "Thinking…" : "Ask"}
      </button>
      {state === "limit" && (
        <p className="mt-2 text-sm text-amber-700">You have used today&apos;s free AI help. <Link href="/pricing" className="underline">Upgrade for unlimited</Link>.</p>
      )}
      {state === "error" && <p className="mt-2 text-sm text-red-600">The AI tutor is unavailable right now. Please try again later.</p>}
      {reply && <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm leading-relaxed">{reply}</p>}
    </div>
  );
}
