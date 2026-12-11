"use client";

import { useState } from "react";
import { evaluate } from "@/lib/calc";

const KEYS = [
  ["C", "(", ")", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["0", ".", "^", "="],
  ["π", "sqrt(", "⌫", "Ans"],
];

/** Simple built-in calculator for the Math section (our own design, not Bluebook/Desmos). */
export default function Calculator({ onClose }: { onClose: () => void }) {
  const [expr, setExpr] = useState("");
  const [shown, setShown] = useState("");
  const [last, setLast] = useState<number | null>(null);

  function press(k: string) {
    if (k === "C") { setExpr(""); setShown(""); return; }
    if (k === "⌫") { setExpr((e) => (e.endsWith("sqrt(") ? e.slice(0, -5) : e.slice(0, -1))); return; }
    if (k === "=") {
      const v = evaluate(expr);
      if (v === null) setShown("Error");
      else { const r = Number(v.toPrecision(12)); setShown(String(r)); setLast(r); setExpr(String(r)); }
      return;
    }
    if (k === "Ans") { if (last !== null) setExpr((e) => e + String(last)); return; }
    setShown("");
    setExpr((e) => e + k);
  }

  return (
    <div className="fixed bottom-20 right-3 z-30 w-64 rounded-xl bg-white p-3 shadow-xl ring-1 ring-slate-300">
      <div className="mb-2 flex items-center justify-between text-sm font-semibold">
        Calculator
        <button onClick={onClose} aria-label="Close calculator" className="rounded px-2 hover:bg-slate-100">✕</button>
      </div>
      <div className="mb-2 min-h-[3rem] rounded bg-slate-100 p-2 text-right font-mono">
        <div className="break-all text-sm text-slate-600">{expr || "0"}</div>
        <div className="text-lg font-semibold">{shown}</div>
      </div>
      <div className="grid grid-cols-4 gap-1">
        {KEYS.flat().map((k) => (
          <button key={k} onClick={() => press(k)}
            className={`rounded py-2 text-sm font-medium ${k === "=" ? "bg-brand text-white" : "bg-slate-100 hover:bg-slate-200"}`}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}
