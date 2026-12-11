import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getEntitlements } from "@/lib/entitlements";
import { DIFFICULTY_LABEL, DOMAINS, SECTION_LABEL, FREE_DAILY_QUESTIONS, type Section } from "@/lib/constants";

type Search = { section?: string; domain?: string; difficulty?: string };

export default async function PracticePage({ searchParams }: { searchParams: Search }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let q = supabase
    .from("questions")
    .select("id,section,domain,skill,difficulty,question_type,stem")
    .order("difficulty")
    .limit(100);
  if (searchParams.section === "rw" || searchParams.section === "math") q = q.eq("section", searchParams.section);
  if (searchParams.domain) q = q.eq("domain", searchParams.domain);
  if (["1", "2", "3"].includes(searchParams.difficulty ?? "")) q = q.eq("difficulty", Number(searchParams.difficulty));
  const { data: questions } = await q;

  const [{ data: attempts }, ent] = await Promise.all([
    supabase.from("practice_attempts").select("question_id,is_correct,created_at").eq("user_id", user!.id).order("created_at"),
    getEntitlements(supabase, user!.id),
  ]);
  const status = new Map<string, boolean>();
  attempts?.forEach((a) => status.set(a.question_id, a.is_correct)); // latest attempt wins

  const section = (searchParams.section as Section) || undefined;
  const domains = section ? DOMAINS[section] : [...DOMAINS.rw, ...DOMAINS.math];
  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${active ? "border-brand bg-brand text-white" : "border-slate-300 bg-white hover:bg-slate-50"}`;
  const href = (patch: Partial<Search>) => {
    const p = new URLSearchParams();
    const merged = { ...searchParams, ...patch };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `/practice?${s}` : "/practice";
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Question bank</h1>
      <p className="mt-1 text-sm text-slate-600">
        {ent.isPaid
          ? "Unlimited practice."
          : `${ent.practiceRemainingToday} of ${FREE_DAILY_QUESTIONS} free questions left today.`}{" "}
        {!ent.isPaid && <Link href="/pricing" className="text-brand underline">Go unlimited</Link>}
      </p>

      <div className="mt-5 space-y-3">
        <div className="flex flex-wrap gap-2">
          <Link href={href({ section: undefined, domain: undefined })} className={chip(!section)}>All</Link>
          {(["rw", "math"] as const).map((s) => (
            <Link key={s} href={href({ section: s, domain: undefined })} className={chip(section === s)}>{SECTION_LABEL[s]}</Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {domains.map((d) => (
            <Link key={d} href={href({ domain: searchParams.domain === d ? undefined : d })} className={chip(searchParams.domain === d)}>{d}</Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3].map((d) => (
            <Link key={d} href={href({ difficulty: searchParams.difficulty === String(d) ? undefined : String(d) })}
              className={chip(searchParams.difficulty === String(d))}>{DIFFICULTY_LABEL[d]}</Link>
          ))}
        </div>
      </div>

      <ul className="mt-6 divide-y divide-slate-200 rounded-xl bg-white ring-1 ring-slate-200">
        {questions?.length ? questions.map((qn) => {
          const done = status.has(qn.id);
          return (
            <li key={qn.id}>
              <Link href={`/practice/${qn.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                <span className="w-6 text-lg">{!done ? "○" : status.get(qn.id) ? "✅" : "❌"}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{qn.skill}</span>
                  <span className="block truncate text-sm text-slate-500">{qn.stem}</span>
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {SECTION_LABEL[qn.section as Section]} · {DIFFICULTY_LABEL[qn.difficulty]}
                </span>
              </Link>
            </li>
          );
        }) : <li className="px-4 py-8 text-center text-slate-500">No questions match these filters yet.</li>}
      </ul>
    </main>
  );
}
