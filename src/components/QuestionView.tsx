"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { DIFFICULTY_LABEL, SECTION_LABEL } from "@/lib/constants";
import type { PublicQuestion } from "@/lib/types";
import DoubtBox from "./DoubtBox";

interface Result {
  correct: boolean;
  correctAnswer: string;
  explanation: string;
  wrongExplanations: Record<string, string>;
  remainingToday: number | null;
}

export default function QuestionView({ question }: { question: PublicQuestion }) {
  const [selected, setSelected] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [limit, setLimit] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const startedAt = useRef(Date.now());

  async function check() {
    if (!selected.trim()) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/practice/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questionId: question.id,
        selected,
        timeSpent: Math.round((Date.now() - startedAt.current) / 1000),
      }),
    });
    if (res.status === 402) setLimit(true);
    else if (!res.ok) setError("Something went wrong. Please try again.");
    else setResult(await res.json());
    setBusy(false);
  }

  return (
    <div className="mt-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
      <div className="text-xs text-slate-500">
        {SECTION_LABEL[question.section]} · {question.domain} · {question.skill} · {DIFFICULTY_LABEL[question.difficulty]}
      </div>
      {question.passage && <p className="mt-4 whitespace-pre-line rounded-lg bg-slate-50 p-4 leading-relaxed">{question.passage}</p>}
      <p className="mt-4 font-medium">{question.stem}</p>

      {question.question_type === "mcq" ? (
        <div className="mt-4 space-y-2">
          {question.choices?.map((c) => {
            const isCorrect = result && c.id === result.correctAnswer;
            const isWrongPick = result && c.id === selected && !result.correct;
            return (
              <div key={c.id}>
                <button
                  disabled={!!result}
                  onClick={() => setSelected(c.id)}
                  className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2 text-left ${
                    isCorrect ? "border-green-500 bg-green-50"
                    : isWrongPick ? "border-red-400 bg-red-50"
                    : selected === c.id ? "border-brand bg-blue-50" : "border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span className="font-semibold">{c.id}</span>
                  <span>{c.text}</span>
                </button>
                {result && c.id !== result.correctAnswer && result.wrongExplanations[c.id] && (
                  <p className="ml-9 mt-1 text-sm text-slate-600">
                    <span className="font-semibold text-red-600">Why not {c.id}: </span>{result.wrongExplanations[c.id]}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <input
          disabled={!!result}
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          placeholder="Type your answer (number or fraction)"
          className="mt-4 w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2"
        />
      )}

      {!result && !limit && (
        <button onClick={check} disabled={busy || !selected.trim()}
          className="mt-5 rounded-lg bg-brand px-5 py-2 font-semibold text-white disabled:opacity-50">
          {busy ? "Checking…" : "Check answer"}
        </button>
      )}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {limit && (
        <div className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4">
          <p className="font-semibold">You have used today&apos;s free questions.</p>
          <p className="mt-1 text-sm text-slate-700">Come back tomorrow, or upgrade for unlimited practice.</p>
          <Link href="/pricing" className="mt-3 inline-block rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">See plans</Link>
        </div>
      )}

      {result && (
        <div className="mt-5 space-y-3">
          <p className={`text-lg font-bold ${result.correct ? "text-green-700" : "text-red-600"}`}>
            {result.correct ? "Correct!" : question.question_type === "spr" ? `Not quite. The answer is ${result.correctAnswer}.` : "Not quite."}
          </p>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="font-semibold">Step-by-step solution</p>
            <p className="mt-1 whitespace-pre-line leading-relaxed">{result.explanation}</p>
          </div>
          <DoubtBox questionId={question.id} />
          {result.remainingToday !== null && (
            <p className="text-sm text-slate-500">{result.remainingToday} free questions left today.</p>
          )}
          <Link href="/practice" className="inline-block rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium">Next question</Link>
        </div>
      )}
    </div>
  );
}
