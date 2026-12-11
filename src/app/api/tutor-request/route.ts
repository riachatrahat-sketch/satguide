import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const PROVIDERS = ["managed_tutors", "afterbell", "either"];

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const b = await req.json().catch(() => null);
  const name = String(b?.name ?? "").trim().slice(0, 120);
  const email = String(b?.email ?? "").trim().slice(0, 200);
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Please enter your name and a valid email." }, { status: 400 });

  const target = b?.targetScore ? Number(b.targetScore) : null;
  if (target !== null && (!Number.isFinite(target) || target < 400 || target > 1600)) {
    return NextResponse.json({ error: "Target score must be between 400 and 1600." }, { status: 400 });
  }
  const provider = PROVIDERS.includes(b?.provider) ? b.provider : "either";
  const testDate = /^\d{4}-\d{2}-\d{2}$/.test(b?.testDate ?? "") ? b.testDate : null;
  const sessionId = /^[0-9a-f-]{36}$/i.test(b?.sessionId ?? "") ? b.sessionId : null;

  const { error } = await supabase.from("tutor_requests").insert({
    user_id: user.id, name, email, target_score: target, test_date: testDate,
    time_zone: String(b?.timeZone ?? "").slice(0, 80) || null,
    budget: String(b?.budget ?? "").slice(0, 80) || null,
    provider, notes: String(b?.notes ?? "").slice(0, 1000) || null,
    session_id: sessionId,
  });
  if (error) return NextResponse.json({ error: "Could not save your request." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
