import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEntitlements } from "@/lib/entitlements";

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const testId = body?.testId;
  if (typeof testId !== "string") return NextResponse.json({ error: "bad request" }, { status: 400 });

  // Resume instead of starting a second session (does not use another free mock).
  const { data: existing } = await supabase
    .from("mock_sessions").select("id").eq("user_id", user.id).eq("test_id", testId).eq("status", "in_progress").maybeSingle();
  if (existing) return NextResponse.json({ sessionId: existing.id });

  const ent = await getEntitlements(supabase, user.id);
  if (!ent.isPaid && ent.mocksRemaining <= 0) return NextResponse.json({ error: "mock_limit" }, { status: 402 });

  const { data: test } = await supabase.from("mock_tests").select("id").eq("id", testId).maybeSingle();
  if (!test) return NextResponse.json({ error: "not found" }, { status: 404 });
  const { data: modules } = await supabase.from("mock_modules").select("id,question_ids").eq("test_id", testId);
  if (!modules || modules.length !== 6 || modules.some((m) => !(m.question_ids as string[]).length)) {
    return NextResponse.json({ error: "test_incomplete" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: session, error } = await admin
    .from("mock_sessions").insert({ user_id: user.id, test_id: testId }).select("id").single();
  if (error || !session) return NextResponse.json({ error: "could not start" }, { status: 500 });
  return NextResponse.json({ sessionId: session.id });
}
