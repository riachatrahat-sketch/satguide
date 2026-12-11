function toNum(s: string): number | null {
  const t = s.trim().replace(/\s+/g, "");
  if (/^-?\d+\/\d+$/.test(t)) {
    const [a, b] = t.split("/").map(Number);
    return b === 0 ? null : a / b;
  }
  if (/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return Number(t);
  return null;
}

/** Grades one answer. mcq compares letters; spr (student-produced response) compares numerically when possible. */
export function gradeAnswer(type: "mcq" | "spr", selected: string | null | undefined, correct: string): boolean {
  if (!selected || !selected.trim()) return false;
  if (type === "mcq") return selected.trim().toUpperCase() === correct.trim().toUpperCase();
  const a = toNum(selected);
  const b = toNum(correct);
  if (a !== null && b !== null) return Math.abs(a - b) < 1e-6;
  return selected.trim().toLowerCase() === correct.trim().toLowerCase();
}
