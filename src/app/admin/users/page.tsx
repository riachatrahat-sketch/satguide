import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export default async function AdminUsers() {
  const { supabase } = await requireAdmin();
  const [{ data: users }, { data: subs }] = await Promise.all([
    supabase.from("profiles").select("id,email,full_name,target_score,test_date,created_at").order("created_at", { ascending: false }).limit(500),
    supabase.from("subscriptions").select("user_id,status,plan"),
  ]);
  const subMap = new Map(subs?.map((s) => [s.user_id, s]));

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Users / leads</h1>
        <a href="/admin/export/users" className="rounded-lg border border-slate-300 px-3 py-1 text-sm">Export CSV</a>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr><th className="px-3 py-2">Name</th><th className="px-3 py-2">Email</th><th className="px-3 py-2">Target</th><th className="px-3 py-2">Test date</th><th className="px-3 py-2">Plan</th><th className="px-3 py-2">Joined</th></tr>
          </thead>
          <tbody>
            {users?.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="px-3 py-2">{u.full_name ?? "—"}</td>
                <td className="px-3 py-2">{u.email}</td>
                <td className="px-3 py-2">{u.target_score ?? "—"}</td>
                <td className="px-3 py-2">{u.test_date ?? "—"}</td>
                <td className="px-3 py-2">{subMap.get(u.id)?.status ?? "free"}</td>
                <td className="px-3 py-2">{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href="/admin" className="mt-4 inline-block text-sm text-brand underline">← Admin home</Link>
    </main>
  );
}
