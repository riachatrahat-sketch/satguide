import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentModule, type SessionRow } from "@/lib/mock";
import { gradeAnswer } from "@/lib/grading";
import { chooseRoute } from "@/lib/scoring";
import { finalizeSession } from "@/lib/mockFinalize";

interface InAnswer { questionId: string; selected: string | null; flagged?: boolean; timeSpent?: number }

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const incoming: InAnswer[] = Array.isArray(body?.answers) ? body.answers : [];

  const admin = createAdminClient();
  const { data: session } = await admin
    .from("mock_sessions").select("*").eq("id", params.id).eq("user_id", user.id).maybeSingle();
  if (!session) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (session.status !== "in_progress") return NextResponse.json({ error: "already finished" }, { status: 409 });

  const row = session as SessionRow;
  const cur = await getCurrentModule(admin, row);
  if (!cur) return NextResponse.json({ error: "module not found" }, { status: 500 });

  const byId = new Map(incoming.map((a) => [a.questionId, a]));
  const [{ data: keys }, { data: qs }] = await Promise.all([
    admin.from("question_keys").select("question_id,correct_answer").in("question_id", cur.questionIds),
    admin.from("questions").select("id,question_type").in("id", cur.questionIds),
  ]);
  const keyMap = new Map((keys ?? []).map((k) => [k.question_id as string, k.correct_answer as string]));
  const typeMap = new Map((qs ?? []).map((q) => [q.id as string, q.question_type as "mcq" | "spr"]));

  let correctCount = 0;
  const rows = cur.questionIds.map((qid) => {
    const a = byId.get(qid);
    const selected = typeof a?.selected === "string" && a.selected.trim() ? a.selected.trim().slice(0, 50) : null;
    const is_correct = gradeAnswer(typeMap.get(qid) ?? "mcq", selected, keyMap.get(qid) ?? "");
    if (is_correct) correctCount += 1;
    return {
      session_id: row.id,
      question_id: qid,
      stage: row.stage,
      selected,
      flagged: !!a?.flagged,
      time_spent_sec: Math.min(3600, Math.max(0, Math.round(Number(a?.timeSpent) || 0))),
      is_correct,
    };
  });
  const { error: upErr } = await admin.from("mock_answers").upsert(rows, { onConflict: "session_id,question_id" });
  if (upErr) return NextResponse.json({ error: "could not save" }, { status: 500 });

  // Adaptive routing: module 1 results decide whether module 2 is the easy or hard version.
  const update: Record<string, unknown> = { stage: row.stage + 1, module_started_at: new Date().toISOString() };
  if (row.stage === 0) update.rw_route = chooseRoute(correctCount, cur.questionIds.length);
  if (row.stage === 2) update.math_route = chooseRoute(correctCount, cur.questionIds.length);
  await admin.from("mock_sessions").update(update).eq("id", row.id);

  if (row.stage === 3) {
    await finalizeSession(admin, row.id);
    return NextResponse.json({ done: true });
  }
  return NextResponse.json({ done: false });
}
