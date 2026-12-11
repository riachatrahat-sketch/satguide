"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const EXAMPLE = `[
  {
    "slug": "math-example-1", "section": "math", "domain": "Algebra",
    "skill": "Linear equations in one variable", "difficulty": 1, "question_type": "mcq",
    "stem": "If 2x = 10, what is x?",
    "choices": [{"id":"A","text":"2"},{"id":"B","text":"5"},{"id":"C","text":"8"},{"id":"D","text":"20"}],
    "correct_answer": "B",
    "explanation": "Divide both sides by 2: x = 5.",
    "wrong_explanations": {"A":"...","C":"...","D":"..."}
  }
]`;

export default function ImportQuestions() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    setMsg(null);
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { setMsg("That is not valid JSON."); setBusy(false); return; }
    const res = await fetch("/api/admin/questions/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questions: parsed }),
    });
    const j = await res.json().catch(() => ({}));
    setMsg(res.ok ? `Saved ${j.saved}. ${j.errors?.length ? "Problems:\n" + j.errors.join("\n") : ""}` : j.error ?? "Import failed.");
    if (res.ok) router.refresh();
    setBusy(false);
  }

  return (
    <details className="mt-4 rounded-xl bg-white p-4 ring-1 ring-slate-200">
      <summary className="cursor-pointer font-semibold">Import or edit questions (JSON)</summary>
      <p className="mt-2 text-sm text-slate-600">
        Paste a JSON list. A question with an existing slug is updated. Every wrong option needs its own explanation.
      </p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} placeholder={EXAMPLE}
        className="mt-2 w-full rounded-lg border border-slate-300 p-2 font-mono text-xs" />
      <button onClick={run} disabled={busy || !text.trim()} className="mt-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {busy ? "Saving…" : "Import"}
      </button>
      {msg && <pre className="mt-2 whitespace-pre-wrap text-sm">{msg}</pre>}
    </details>
  );
}
