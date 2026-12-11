import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEntitlements } from "@/lib/entitlements";
import { FREE_DAILY_DOUBTS } from "@/lib/constants";

// AI doubt-solving. Needs ANTHROPIC_API_KEY (a paid API). Without a key this returns 503 and the UI hides itself.
export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const questionId = body?.questionId;
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, 500) : "";
  if (typeof questionId !== "string" || !message) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const admin = createAdminClient();

  // Only after the student has answered, so the AI can never be used to read the answer in advance.
  const { count: answered } = await admin.from("practice_attempts").select("id", { count: "exact", head: true })
    .eq("user_id", user.id).eq("question_id", questionId);
  if (!answered) return NextResponse.json({ error: "answer_first" }, { status: 403 });

  const ent = await getEntitlements(supabase, user.id);
  if (!ent.isPaid) {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const { count: used } = await admin.from("doubt_messages").select("id", { count: "exact", head: true })
      .eq("user_id", user.id).gte("created_at", start.toISOString());
    if ((used ?? 0) >= FREE_DAILY_DOUBTS) return NextResponse.json({ error: "daily_limit" }, { status: 402 });
  }

  const [{ data: q }, { data: key }] = await Promise.all([
    admin.from("questions").select("passage,stem,choices").eq("id", questionId).single(),
    admin.from("question_keys").select("correct_answer,explanation").eq("question_id", questionId).single(),
  ]);
  if (!q || !key) return NextResponse.json({ error: "not found" }, { status: 404 });

  const system =
    "You are a patient SAT tutor inside the SatGuide app. The student has already answered this practice question. " +
    "Help them understand it: explain the reasoning step by step so they learn the method, and do not simply state the answer. " +
    "Keep the reply under 200 words and use plain language. Never claim that a question will appear on a real SAT. " +
    "Only discuss this question or closely related SAT skills; politely steer back otherwise.";
  const context =
    `Question: ${q.passage ? q.passage + "\n" : ""}${q.stem}\n` +
    (q.choices ? `Choices: ${JSON.stringify(q.choices)}\n` : "") +
    `Official answer: ${key.correct_answer}\nOfficial solution: ${key.explanation}\n\nStudent's doubt: ${message}`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 500,
      system,
      messages: [{ role: "user", content: context }],
    }),
  });
  if (!res.ok) return NextResponse.json({ error: "ai_unavailable" }, { status: 502 });
  const json = await res.json();
  const reply = json?.content?.find((c: { type: string }) => c.type === "text")?.text;
  if (!reply) return NextResponse.json({ error: "ai_unavailable" }, { status: 502 });

  await admin.from("doubt_messages").insert({ user_id: user.id, question_id: questionId });
  return NextResponse.json({ reply });
}
