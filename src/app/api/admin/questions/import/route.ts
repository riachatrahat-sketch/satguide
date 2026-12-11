import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { importQuestions } from "@/lib/importQuestions";
import type { QuestionInput } from "@/lib/questionSchema";

export async function POST(req: Request) {
  if (!(await getAdminUser())) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const body = await req.json().catch(() => null);
  const list = body?.questions;
  if (!Array.isArray(list) || list.length === 0 || list.length > 200) {
    return NextResponse.json({ error: "Send a JSON list of 1-200 questions." }, { status: 400 });
  }
  const res = await importQuestions(createAdminClient(), list as QuestionInput[]);
  return NextResponse.json({ saved: res.saved, errors: res.errors });
}
