"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Calculator from "./Calculator";
import { SECTION_LABEL, type Section } from "@/lib/constants";
import type { PublicQuestion } from "@/lib/types";

interface AnswerState { selected: string; flagged: boolean; timeSpent: number }
type Answers = Record<string, AnswerState>;

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function MockRunner(props: {
  sessionId: string;
  stage: number;
  section: Section;
  moduleNo: 1 | 2;
  questions: PublicQuestion[];
  secondsLeft: number;
}) {
  const { sessionId, stage, section, moduleNo, questions, secondsLeft } = props;
  const router = useRouter();
  const storeKey = `satguide-mock-${sessionId}-${stage}`;

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [remaining, setRemaining] = useState(secondsLeft);
  const [showTimer, setShowTimer] = useState(true);
  const [showNav, setShowNav] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const answersRef = useRef<Answers>({});
  answersRef.current = answers;
  const lastSwitch = useRef(Date.now());
  const submitting = useRef(false);

  // Restore saved answers after a page reload (the server keeps the clock, so the timer is not reset).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storeKey);
      if (saved) setAnswers(JSON.parse(saved));
    } catch { /* storage unavailable */ }
  }, [storeKey]);
  useEffect(() => {
    try { localStorage.setItem(storeKey, JSON.stringify(answers)); } catch { /* ignore */ }
  }, [answers, storeKey]);

  const q = questions[index];

  /** Adds the time spent on the current question, then resets the stopwatch. Returns the updated answers. */
  const commitTime = useCallback((): Answers => {
    const now = Date.now();
    const spent = Math.round((now - lastSwitch.current) / 1000);
    lastSwitch.current = now;
    const cur = questions[index];
    const prev = answersRef.current[cur.id] ?? { selected: "", flagged: false, timeSpent: 0 };
    const next = { ...answersRef.current, [cur.id]: { ...prev, timeSpent: prev.timeSpent + spent } };
    answersRef.current = next;
    setAnswers(next);
    return next;
  }, [index, questions]);

  const goTo = (i: number) => {
    commitTime();
    setIndex(i);
    setShowNav(false);
  };

  const submit = useCallback(async () => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    const final = commitTime();
    const payload = questions.map((qq) => ({
      questionId: qq.id,
      selected: final[qq.id]?.selected || null,
      flagged: !!final[qq.id]?.flagged,
      timeSpent: final[qq.id]?.timeSpent ?? 0,
    }));
    try {
      const res = await fetch(`/api/mock/${sessionId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: payload }),
      });
      if (!res.ok) throw new Error("submit failed");
      const j = await res.json();
      try { localStorage.removeItem(storeKey); } catch { /* ignore */ }
      if (j.done) router.push(`/mock/${sessionId}/report`);
      else router.refresh();
    } catch {
      submitting.current = false;
      setBusy(false);
      setError("Could not submit. Check your connection and try again.");
    }
  }, [commitTime, questions, sessionId, storeKey, router]);

  // Countdown. When time runs out the module is submitted automatically.
  useEffect(() => {
    const deadline = Date.now() + secondsLeft * 1000;
    const t = setInterval(() => {
      const left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) { clearInterval(t); submit(); }
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft]);

  const setSelected = (v: string) =>
    setAnswers((a) => ({ ...a, [q.id]: { selected: v, flagged: a[q.id]?.flagged ?? false, timeSpent: a[q.id]?.timeSpent ?? 0 } }));
  const toggleFlag = () =>
    setAnswers((a) => ({ ...a, [q.id]: { selected: a[q.id]?.selected ?? "", flagged: !a[q.id]?.flagged, timeSpent: a[q.id]?.timeSpent ?? 0 } }));

  const unanswered = questions.filter((qq) => !answers[qq.id]?.selected).length;
  const cur = answers[q.id];

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-3xl flex-col px-4 pb-24 pt-4">
      <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200">
        <div className="text-sm font-semibold">
          {SECTION_LABEL[section]} · Module {moduleNo} of 2
        </div>
        <div className="flex items-center gap-3">
          {showTimer && (
            <span className={`font-mono text-lg font-bold ${remaining <= 60 ? "text-red-600" : ""}`} aria-live="off">{fmt(remaining)}</span>
          )}
          <button onClick={() => setShowTimer((s) => !s)} className="text-xs text-slate-500 underline">
            {showTimer ? "Hide" : "Show timer"}
          </button>
        </div>
      </div>

      <div className="mt-4 flex-1 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
        <div className="flex items-center justify-between text-sm text-slate-500">
          <span>Question {index + 1} of {questions.length}</span>
          <button onClick={toggleFlag} className={`rounded px-2 py-1 ${cur?.flagged ? "bg-amber-100 text-amber-800" : "hover:bg-slate-100"}`}>
            {cur?.flagged ? "⚑ Flagged" : "⚐ Flag for review"}
          </button>
        </div>
        {q.passage && <p className="mt-4 whitespace-pre-line rounded-lg bg-slate-50 p-4 leading-relaxed">{q.passage}</p>}
        <p className="mt-4 font-medium">{q.stem}</p>

        {q.question_type === "mcq" ? (
          <div className="mt-4 space-y-2">
            {q.choices?.map((c) => (
              <button key={c.id} onClick={() => setSelected(c.id)}
                className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2 text-left ${
                  cur?.selected === c.id ? "border-brand bg-blue-50" : "border-slate-300 hover:bg-slate-50"}`}>
                <span className="font-semibold">{c.id}</span>
                <span>{c.text}</span>
              </button>
            ))}
          </div>
        ) : (
          <input value={cur?.selected ?? ""} onChange={(e) => setSelected(e.target.value)}
            placeholder="Type your answer" className="mt-4 w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2" />
        )}
      </div>

      {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}

      {showCalc && section === "math" && <Calculator onClose={() => setShowCalc(false)} />}

      {showNav && (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/30 p-3 sm:items-center" onClick={() => setShowNav(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <p className="mb-3 font-semibold">Jump to a question</p>
            <div className="grid grid-cols-6 gap-2">
              {questions.map((qq, i) => (
                <button key={qq.id} onClick={() => goTo(i)}
                  className={`relative rounded border py-2 text-sm ${i === index ? "border-brand bg-blue-50" : answers[qq.id]?.selected ? "bg-slate-100" : "border-dashed"}`}>
                  {i + 1}
                  {answers[qq.id]?.flagged && <span className="absolute -right-1 -top-1 text-xs text-amber-600">⚑</span>}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">Dashed = unanswered · ⚑ = flagged for review</p>
          </div>
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <p className="text-lg font-bold">Finish this module?</p>
            <p className="mt-2 text-sm text-slate-600">
              {unanswered > 0 ? `You have ${unanswered} unanswered question${unanswered > 1 ? "s" : ""}. ` : ""}
              You cannot come back to this module after submitting.
            </p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setConfirm(false)} className="flex-1 rounded-lg border border-slate-300 py-2">Keep working</button>
              <button onClick={submit} disabled={busy} className="flex-1 rounded-lg bg-brand py-2 font-semibold text-white disabled:opacity-60">
                {busy ? "Submitting…" : "Submit module"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3">
          <button onClick={() => goTo(index - 1)} disabled={index === 0} className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40">Back</button>
          <button onClick={() => setShowNav(true)} className="flex-1 rounded-lg bg-slate-100 py-2 text-sm font-medium">
            Q {index + 1}/{questions.length} ▾
          </button>
          {section === "math" && (
            <button onClick={() => setShowCalc((s) => !s)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">🧮</button>
          )}
          {index < questions.length - 1 ? (
            <button onClick={() => goTo(index + 1)} className="rounded-lg bg-brand px-4 py-2 font-semibold text-white">Next</button>
          ) : (
            <button onClick={() => { commitTime(); setConfirm(true); }} className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white">Finish</button>
          )}
        </div>
      </div>
    </div>
  );
}
