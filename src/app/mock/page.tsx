import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getEntitlements } from "@/lib/entitlements";
import { FREE_MOCKS, MODULE_SECONDS } from "@/lib/constants";
import StartMockButton from "@/components/StartMockButton";

export default async function MockListPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: tests }, { data: sessions }, ent] = await Promise.all([
    supabase.from("mock_tests").select("id,title,description").order("created_at"),
    supabase.from("mock_sessions").select("id,test_id,status,total_score,started_at").eq("user_id", user!.id).order("started_at", { ascending: false }),
    getEntitlements(supabase, user!.id),
  ]);
  const inProgress = new Set(sessions?.filter((s) => s.status === "in_progress").map((s) => s.test_id));

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">Mock tests</h1>
      <p className="mt-1 text-sm text-slate-600">
        Full Digital SAT format: Reading &amp; Writing ({MODULE_SECONDS.rw / 60} min per module) then Math ({MODULE_SECONDS.math / 60} min per module),
        two modules each. Your second module adapts to how you do on the first.{" "}
        {ent.isPaid ? "Unlimited mocks." : `${ent.mocksRemaining} of ${FREE_MOCKS} free mock left.`}
      </p>

      <div className="mt-5 space-y-3">
        {tests?.length ? tests.map((t) => (
          <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 ring-1 ring-slate-200">
            <div>
              <p className="font-semibold">{t.title}</p>
              {t.description && <p className="text-sm text-slate-600">{t.description}</p>}
            </div>
            <StartMockButton testId={t.id} resume={inProgress.has(t.id)} />
          </div>
        )) : <p className="rounded-xl bg-white p-6 text-center text-slate-500 ring-1 ring-slate-200">No mock tests published yet.</p>}
      </div>

      {!!sessions?.length && (
        <>
          <h2 className="mt-8 text-lg font-semibold">Your attempts</h2>
          <ul className="mt-2 divide-y divide-slate-200 rounded-xl bg-white ring-1 ring-slate-200">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link href={s.status === "completed" ? `/mock/${s.id}/report` : `/mock/${s.id}`} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50">
                  <span className="text-sm text-slate-600">{new Date(s.started_at).toLocaleDateString()}</span>
                  <span className="font-medium">{s.status === "completed" ? `Estimated score: ${s.total_score}` : "In progress, resume"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
