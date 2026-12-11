import type { SupabaseClient } from "@supabase/supabase-js";
import type { Section } from "./constants";
import { buildReport, maxWeight, type GradedItem } from "./scoring";

/** Computes the score estimate and reports once all 4 modules are submitted. Runs on the server only. */
export async function finalizeSession(admin: SupabaseClient, sessionId: string) {
  const { data: s } = await admin.from("mock_sessions").select("*").eq("id", sessionId).single();
  if (!s) throw new Error("session not found");

  const { data: modules } = await admin.from("mock_modules").select("*").eq("test_id", s.test_id);
  const allIds = [...new Set((modules ?? []).flatMap((m) => m.question_ids as string[]))];
  const { data: qs } = await admin.from("questions").select("id,section,domain,skill,difficulty").in("id", allIds);
  const meta = new Map((qs ?? []).map((q) => [q.id as string, q]));

  const { data: answers } = await admin.from("mock_answers").select("*").eq("session_id", sessionId);
  const items: Record<Section, GradedItem[]> = { rw: [], math: [] };
  for (const a of answers ?? []) {
    const m = meta.get(a.question_id);
    if (!m) continue;
    items[m.section as Section].push({
      questionId: a.question_id,
      section: m.section as Section,
      moduleNo: a.stage % 2 === 0 ? 1 : 2,
      skill: m.skill,
      domain: m.domain,
      difficulty: m.difficulty,
      correct: a.is_correct,
      timeSec: a.time_spent_sec,
    });
  }

  // Maximum possible = module 1 + the HARD module 2, so the easy route cannot reach the top score.
  const maxFor = (section: Section) => {
    const ids = (modules ?? [])
      .filter((m) => m.section === section && (m.module_no === 1 || m.variant === "hard"))
      .flatMap((m) => m.question_ids as string[]);
    return maxWeight(ids.map((id) => meta.get(id)?.difficulty ?? 2));
  };

  const report = buildReport(
    { route: (s.rw_route ?? "easy") as "easy" | "hard", items: items.rw, maxWeight: maxFor("rw") },
    { route: (s.math_route ?? "easy") as "easy" | "hard", items: items.math, maxWeight: maxFor("math") }
  );

  await admin.from("mock_sessions").update({
    status: "completed",
    stage: 4,
    rw_score: report.sections.rw.score,
    math_score: report.sections.math.score,
    total_score: report.total,
    report,
    finished_at: new Date().toISOString(),
  }).eq("id", sessionId);
}
