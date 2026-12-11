import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export default async function AdminTutorRequests() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("tutor_requests").select("*").order("created_at", { ascending: false }).limit(500);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tutor requests</h1>
        <a href="/admin/export/tutor-requests" className="rounded-lg border border-slate-300 px-3 py-1 text-sm">Export CSV</a>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr><th className="px-3 py-2">Name</th><th className="px-3 py-2">Email</th><th className="px-3 py-2">Target</th><th className="px-3 py-2">Test date</th><th className="px-3 py-2">Time zone</th><th className="px-3 py-2">Budget</th><th className="px-3 py-2">Provider</th><th className="px-3 py-2">Status</th></tr>
          </thead>
          <tbody>
            {data?.map((t) => (
              <tr key={t.id} className="border-t border-slate-100">
                <td className="px-3 py-2">{t.name}</td><td className="px-3 py-2">{t.email}</td>
                <td className="px-3 py-2">{t.target_score ?? "—"}</td><td className="px-3 py-2">{t.test_date ?? "—"}</td>
                <td className="px-3 py-2">{t.time_zone ?? "—"}</td><td className="px-3 py-2">{t.budget ?? "—"}</td>
                <td className="px-3 py-2">{t.provider}</td><td className="px-3 py-2">{t.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href="/admin" className="mt-4 inline-block text-sm text-brand underline">← Admin home</Link>
    </main>
  );
}
