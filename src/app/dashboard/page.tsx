import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getEntitlements } from "@/lib/entitlements";
import { FREE_DAILY_QUESTIONS, FREE_MOCKS } from "@/lib/constants";
import { computeStreak } from "@/lib/streak";

export default async function Dashboard() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const since = new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString();
  const [ent, { data: recent }, { data: last }] = await Promise.all([
    getEntitlements(supabase, user.id),
    supabase.from("practice_attempts").select("created_at").eq("user_id", user.id).gte("created_at", since),
    supabase.from("mock_sessions").select("id,total_score,finished_at").eq("user_id", user.id).eq("status", "completed")
      .order("finished_at", { ascending: false }).limit(1).maybeSingle(),
  ]);

  const streak = computeStreak((recent ?? []).map((r) => r.created_at));
  const card = "rounded-2xl bg-white p-5 ring-1 ring-slate-200 hover:ring-brand";
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Hi {user.user_metadata?.full_name ?? user.email} 👋</h1>
      <p className="mt-1 text-sm text-slate-600">
        {ent.isPaid ? "You have unlimited practice and mocks." : `Free plan: ${ent.practiceRemainingToday}/${FREE_DAILY_QUESTIONS} questions left today, ${ent.mocksRemaining}/${FREE_MOCKS} free mock left.`}
      </p>

      <p className="mt-2 text-sm font-medium">
        {streak > 0 ? `🔥 ${streak}-day practice streak` : "Practise today to start a streak."}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href="/practice" className={card}><p className="font-bold">Practice questions</p><p className="text-sm text-slate-600">By topic and difficulty, with solutions.</p></Link>
        <Link href="/mock" className={card}><p className="font-bold">Full mock test</p><p className="text-sm text-slate-600">Timed, adaptive, Digital SAT format.</p></Link>
        {last && (
          <Link href={`/mock/${last.id}/report`} className={card}>
            <p className="font-bold">Latest estimate: {last.total_score}</p><p className="text-sm text-slate-600">View your score and weak-topic report.</p>
          </Link>
        )}
        <Link href="/mistakes" className={card}><p className="font-bold">Mistake log</p><p className="text-sm text-slate-600">Retry questions you got wrong.</p></Link>
        <Link href="/plan" className={card}><p className="font-bold">Study plan</p><p className="text-sm text-slate-600">Weekly goals based on your target and test date.</p></Link>
        <Link href="/tutor" className={card}><p className="font-bold">Book a tutor</p><p className="text-sm text-slate-600">One-to-one help via Managed Tutors or Afterbell.</p></Link>
        <Link href="/settings" className={card}><p className="font-bold">Settings</p><p className="text-sm text-slate-600">Target score, test date, preferences.</p></Link>
      </div>

      <form action="/auth/signout" method="post" className="mt-8">
        <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm">Log out</button>
      </form>
    </main>
  );
}
