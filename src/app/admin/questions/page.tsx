import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { DIFFICULTY_LABEL, SECTION_LABEL, type Section } from "@/lib/constants";
import ImportQuestions from "@/components/ImportQuestions";

export default async function AdminQuestions() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("questions").select("id,slug,section,domain,skill,difficulty,source,status").order("created_at", { ascending: false }).limit(300);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold">Questions ({data?.length ?? 0})</h1>
      <p className="mt-1 text-sm text-slate-600">
        Only original or properly licensed questions. Never leaked or reconstructed real SAT questions.
      </p>
      <ImportQuestions />
      <div className="mt-6 overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr><th className="px-3 py-2">Slug</th><th className="px-3 py-2">Section</th><th className="px-3 py-2">Skill</th><th className="px-3 py-2">Level</th><th className="px-3 py-2">Source</th><th className="px-3 py-2">Status</th></tr>
          </thead>
          <tbody>
            {data?.map((q) => (
              <tr key={q.id} className="border-t border-slate-100">
                <td className="px-3 py-2 font-mono text-xs">{q.slug}</td>
                <td className="px-3 py-2">{SECTION_LABEL[q.section as Section]}</td>
                <td className="px-3 py-2">{q.skill}</td>
                <td className="px-3 py-2">{DIFFICULTY_LABEL[q.difficulty]}</td>
                <td className="px-3 py-2">{q.source}</td>
                <td className="px-3 py-2">{q.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href="/admin" className="mt-4 inline-block text-sm text-brand underline">← Admin home</Link>
    </main>
  );
}
