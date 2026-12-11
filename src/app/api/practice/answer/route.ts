import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEntitlements } from "@/lib/entitlements";
import { gradeAnswer } from "@/lib/grading";

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const questionId = body?.questionId;
  const selected = typeof body?.selected === "string" ? body.selected.slice(0, 50) : "";
  const timeSpent = Math.min(3600, Math.max(0, Number(body?.timeSpent) || 0));
  if (typeof questionId !== "string" || !selected) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const ent = await getEntitlements(supabase, user.id);
  if (!ent.isPaid && ent.practiceRemainingToday <= 0) {
    return NextResponse.json({ error: "daily_limit" }, { status: 402 });
  }

  const { data: question } = await supabase.from("questions").select("id,question_type").eq("id", questionId).maybeSingle();
  if (!question) return NextResponse.json({ error: "not found" }, { status: 404 });

  const admin = createAdminClient();
  const { data: key } = await admin.from("question_keys").select("*").eq("question_id", questionId).single();
  if (!key) return NextResponse.json({ error: "not found" }, { status: 404 });

  const correct = gradeAnswer(question.question_type, selected, key.correct_answer);
  await admin.from("practice_attempts").insert({
    user_id: user.id, question_id: questionId, selected, is_correct: correct, time_spent_sec: timeSpent,
  });

  return NextResponse.json({
    correct,
    correctAnswer: key.correct_answer,
    explanation: key.explanation,
    wrongExplanations: key.wrong_explanations ?? {},
    remainingToday: ent.isPaid ? null : ent.practiceRemainingToday - 1,
  });
}
