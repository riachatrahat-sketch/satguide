import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export default async function AdminHome() {
  const { supabase } = await requireAdmin();
  const count = async (table: string, filter?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = supabase.from(table).select("*", { count: "exact", head: true });
    if (filter) q = filter(q);
    return (await q).count ?? 0;
  };
  const [users, questions, mocks, tutors, paid] = await Promise.all([
    count("profiles"),
    count("questions"),
    count("mock_sessions", (q) => q.eq("status", "completed")),
    count("tutor_requests"),
    count("subscriptions", (q) => q.in("status", ["active", "trialing"])),
  ]);
  // Funnel: sign-up -> first practice -> first mock -> paid -> tutor request (distinct students at each step).
  const distinct = async (table: string, filter?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = supabase.from(table).select("user_id").limit(10000);
    if (filter) q = filter(q);
    return new Set(((await q).data ?? []).map((r: { user_id: string }) => r.user_id)).size;
  };
  const [practised, startedMock, finishedMock, requested] = await Promise.all([
    distinct("practice_attempts"),
    distinct("mock_sessions"),
    distinct("mock_sessions", (q) => q.eq("status", "completed")),
    distinct("tutor_requests"),
  ]);
  const funnel = [
    ["Signed up", users], ["Practised", practised], ["Started a mock", startedMock],
    ["Finished a mock", finishedMock], ["Paid", paid], ["Requested a tutor", requested],
  ] as const;
  const cards = [
    ["Users / leads", users, "/admin/users"],
    ["Questions", questions, "/admin/questions"],
    ["Mocks completed", mocks, null],
    ["Tutor requests", tutors, "/admin/tutor-requests"],
    ["Paid subscribers", paid, null],
  ] as const;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Admin</h1>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map(([label, n, href]) => {
          const body = (<><p className="text-3xl font-extrabold">{n}</p><p className="text-sm text-slate-600">{label}</p></>);
          return href
            ? <Link key={label} href={href} className="rounded-xl bg-white p-4 ring-1 ring-slate-200 hover:ring-brand">{body}</Link>
            : <div key={label} className="rounded-xl bg-white p-4 ring-1 ring-slate-200">{body}</div>;
        })}
      </div>

      <h2 className="mt-8 text-lg font-semibold">Funnel</h2>
      <ol className="mt-3 space-y-2">
        {funnel.map(([label, n]) => (
          <li key={label} className="flex items-center gap-3 text-sm">
            <span className="w-40 text-slate-600">{label}</span>
            <span className="h-3 rounded bg-brand" style={{ width: `${users ? Math.max(2, (n / users) * 100) : 2}%` }} />
            <span className="font-semibold">{n}{users ? ` (${Math.round((n / users) * 100)}%)` : ""}</span>
          </li>
        ))}
      </ol>
    </main>
  );
}
