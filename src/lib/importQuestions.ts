import type { SupabaseClient } from "@supabase/supabase-js";
import { validateQuestion, type QuestionInput } from "./questionSchema";

/** Upserts questions (matched by slug) and their answer keys. Used by the seed script and the admin import. */
export async function importQuestions(admin: SupabaseClient, items: QuestionInput[]) {
  const result = { saved: 0, errors: [] as string[], ids: new Map<string, string>() };

  for (const q of items) {
    const errs = validateQuestion(q);
    if (errs.length) {
      result.errors.push(`${q.slug ?? "(no slug)"}: ${errs.join("; ")}`);
      continue;
    }
    const { data, error } = await admin
      .from("questions")
      .upsert(
        {
          slug: q.slug, section: q.section, domain: q.domain, skill: q.skill, difficulty: q.difficulty,
          question_type: q.question_type, passage: q.passage ?? null, stem: q.stem,
          choices: q.question_type === "mcq" ? q.choices : null,
          source: q.source ?? "original", status: "published",
        },
        { onConflict: "slug" }
      )
      .select("id")
      .single();
    if (error || !data) {
      result.errors.push(`${q.slug}: ${error?.message ?? "save failed"}`);
      continue;
    }
    const { error: keyErr } = await admin.from("question_keys").upsert({
      question_id: data.id,
      correct_answer: q.correct_answer,
      explanation: q.explanation,
      wrong_explanations: q.wrong_explanations ?? {},
    });
    if (keyErr) {
      result.errors.push(`${q.slug}: ${keyErr.message}`);
      continue;
    }
    result.ids.set(q.slug, data.id);
    result.saved += 1;
  }
  return result;
}

/** Builds a small demo mock from seed questions tagged with demo_slot (m1 / easy / hard). */
export async function buildDemoMock(admin: SupabaseClient, items: QuestionInput[], ids: Map<string, string>, title: string) {
  const { data: existing } = await admin.from("mock_tests").select("id").eq("title", title).maybeSingle();
  let testId = existing?.id as string | undefined;
  if (!testId) {
    const { data, error } = await admin
      .from("mock_tests")
      .insert({ title, description: "Short demo mock with original practice questions. Real timing, adaptive second module." })
      .select("id")
      .single();
    if (error || !data) throw new Error(error?.message ?? "could not create mock");
    testId = data.id as string;
  }
  const slotIds = (section: string, slot: string) =>
    items.filter((q) => q.section === section && q.demo_slot === slot).map((q) => ids.get(q.slug)!).filter(Boolean);

  const rows = (["rw", "math"] as const).flatMap((section) => [
    { test_id: testId, section, module_no: 1, variant: "router", question_ids: slotIds(section, "m1") },
    { test_id: testId, section, module_no: 2, variant: "easy", question_ids: slotIds(section, "easy") },
    { test_id: testId, section, module_no: 2, variant: "hard", question_ids: slotIds(section, "hard") },
  ]);
  const { error } = await admin.from("mock_modules").upsert(rows, { onConflict: "test_id,section,module_no,variant" });
  if (error) throw new Error(error.message);
  return testId;
}
