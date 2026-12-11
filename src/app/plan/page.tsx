import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { buildPlan } from "@/lib/studyPlan";

export const metadata = { title: "Study plan | SatGuide" };

export default async function PlanPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: profile }, { data: last }] = await Promise.all([
    supabase.from("profiles").select("target_score,test_date").eq("id", user!.id).single(),
    supabase.from("mock_sessions").select("total_score,report").eq("user_id", user!.id).eq("status", "completed")
      .order("finished_at", { ascending: false }).limit(1).maybeSingle(),
  ]);

  const weakest = ((last?.report as { weakest?: { skill: string }[] } | null)?.weakest ?? []).map((w) => w.skill);
  const plan = buildPlan({
    targetScore: profile?.target_score, testDate: profile?.test_date, latestScore: last?.total_score, weakest,
  });

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold">Your study plan</h1>
      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200"><p className="text-2xl font-bold">{last?.total_score ?? "—"}</p><p className="text-xs text-slate-500">Latest estimate</p></div>
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200"><p className="text-2xl font-bold">{profile?.target_score ?? "—"}</p><p className="text-xs text-slate-500">Target</p></div>
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200"><p className="text-2xl font-bold">{plan.weeksLeft ?? "—"}</p><p className="text-xs text-slate-500">Weeks left</p></div>
      </div>
      <ol className="mt-6 list-decimal space-y-3 rounded-2xl bg-white p-5 pl-9 ring-1 ring-slate-200">
        {plan.steps.map((s) => <li key={s}>{s}</li>)}
      </ol>
      <div className="mt-5 flex gap-3 text-sm">
        <Link href="/settings" className="text-brand underline">Set target score &amp; test date</Link>
        <Link href="/mock" className="text-brand underline">Take a mock</Link>
      </div>
    </main>
  );
}
