import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { DIFFICULTY_LABEL, SECTION_LABEL, type Section } from "@/lib/constants";

export const metadata = { title: "Mistake log | SatGuide" };

export default async function MistakesPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Latest practice result per question; a question leaves the log once you answer it correctly.
  const [{ data: attempts }, { data: mockWrong }] = await Promise.all([
    supabase.from("practice_attempts").select("question_id,is_correct,created_at").eq("user_id", user!.id).order("created_at"),
    supabase.from("mock_answers").select("question_id,is_correct").eq("is_correct", false),
  ]);
  const latest = new Map<string, boolean>();
  attempts?.forEach((a) => latest.set(a.question_id, a.is_correct));
  const wrongIds = new Set<string>();
  latest.forEach((ok, id) => { if (!ok) wrongIds.add(id); });
  mockWrong?.forEach((m) => { if (latest.get(m.question_id) !== true) wrongIds.add(m.question_id); });

  const ids = [...wrongIds];
  const { data: questions } = ids.length
    ? await supabase.from("questions").select("id,section,skill,difficulty,stem").in("id", ids)
    : { data: [] as { id: string; section: Section; skill: string; difficulty: number; stem: string }[] };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">Mistake log</h1>
      <p className="mt-1 text-sm text-slate-600">Questions you got wrong. Retry them until you get each one right.</p>

      {questions?.length ? (
        <>
          <Link href={`/practice/${questions[0].id}`} className="mt-4 inline-block rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">
            Retry wrong questions ({questions.length})
          </Link>
          <ul className="mt-4 divide-y divide-slate-200 rounded-xl bg-white ring-1 ring-slate-200">
            {questions.map((q) => (
              <li key={q.id}>
                <Link href={`/practice/${q.id}`} className="block px-4 py-3 hover:bg-slate-50">
                  <span className="block font-medium">{q.skill}</span>
                  <span className="block truncate text-sm text-slate-500">{q.stem}</span>
                  <span className="text-xs text-slate-400">{SECTION_LABEL[q.section as Section]} · {DIFFICULTY_LABEL[q.difficulty]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-6 rounded-xl bg-white p-6 text-center text-slate-600 ring-1 ring-slate-200">
          No mistakes to review. Keep practising!
        </p>
      )}
    </main>
  );
}
