import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SECTION_LABEL, offerForScore, type Section } from "@/lib/constants";

interface Report {
  total: number;
  sections: Record<Section, { route: string; score: number; correct: number; total: number; avgTimeSec: number }>;
  weakest: { skill: string; domain: string; section: Section; correct: number; total: number; accuracy: number }[];
  skills: { skill: string; domain: string; section: Section; correct: number; total: number; accuracy: number }[];
  items: { questionId: string; section: Section; moduleNo: number; skill: string; correct: boolean; timeSec: number }[];
}

export default async function ReportPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: session } = await supabase.from("mock_sessions").select("*").eq("id", params.id).maybeSingle();
  if (!session) notFound();
  if (session.status !== "completed" || !session.report) redirect(`/mock/${params.id}`);
  const r = session.report as Report;
  const offer = offerForScore(r.total);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">Your score report</h1>

      <section className="mt-4 rounded-2xl bg-white p-6 text-center ring-1 ring-slate-200">
        <p className="text-sm text-slate-500">Estimated total score (400–1600)</p>
        <p className="text-6xl font-extrabold text-brand">{r.total}</p>
        <p className="mt-2 text-xs text-slate-500">
          This is a practice estimate, not an official SAT score. Real scoring is done by the test maker.
        </p>
      </section>

      <section className="mt-4 grid gap-3 sm:grid-cols-2">
        {(["rw", "math"] as const).map((s) => (
          <div key={s} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">{SECTION_LABEL[s]}</p>
            <p className="text-3xl font-bold">{r.sections[s].score}<span className="text-base font-normal text-slate-400"> / 800</span></p>
            <p className="mt-2 text-sm text-slate-600">
              {r.sections[s].correct} of {r.sections[s].total} correct · avg {r.sections[s].avgTimeSec}s per question
            </p>
            <p className="text-sm text-slate-600">Module 2 level: {r.sections[s].route === "hard" ? "Harder" : "Easier"}</p>
          </div>
        ))}
      </section>

      <section className="mt-6">
        <h2 className="text-lg font-semibold">Your weakest skills</h2>
        {r.weakest.length ? (
          <ul className="mt-2 space-y-2">
            {r.weakest.map((w) => (
              <li key={`${w.section}-${w.skill}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-4 ring-1 ring-slate-200">
                <div>
                  <p className="font-medium">{w.skill}</p>
                  <p className="text-sm text-slate-500">{SECTION_LABEL[w.section]} · {w.correct}/{w.total} correct</p>
                </div>
                <Link href={`/practice?section=${w.section}&domain=${encodeURIComponent(w.domain)}`} className="rounded-lg border border-brand px-3 py-1 text-sm font-medium text-brand">
                  Practise this
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="mt-2 text-slate-600">No weak spots in this test. Great work!</p>}
      </section>

      <section className="mt-6 rounded-2xl bg-blue-50 p-5 ring-1 ring-blue-200">
        <h2 className="text-lg font-semibold">{offer.title}</h2>
        <p className="mt-1 text-sm text-slate-700">
          {offer.text} Tell us your target score and test date and we will match you with a tutor through Managed Tutors or Afterbell Academy.
        </p>
        <Link href={`/tutor?session=${session.id}&interest=${offer.key}`} className="mt-3 inline-block rounded-lg bg-brand px-5 py-2 font-semibold text-white">Book a Tutor</Link>
        <Link href="/plan" className="ml-3 text-sm text-brand underline">See my study plan</Link>
      </section>

      <section className="mt-6">
        <h2 className="text-lg font-semibold">Time per question</h2>
        <div className="mt-2 overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr><th className="px-3 py-2">#</th><th className="px-3 py-2">Section</th><th className="px-3 py-2">Skill</th><th className="px-3 py-2">Result</th><th className="px-3 py-2">Time</th></tr>
            </thead>
            <tbody>
              {r.items.map((it, i) => (
                <tr key={it.questionId} className="border-t border-slate-100">
                  <td className="px-3 py-2">{i + 1}</td>
                  <td className="px-3 py-2">{SECTION_LABEL[it.section]} M{it.moduleNo}</td>
                  <td className="px-3 py-2">{it.skill}</td>
                  <td className="px-3 py-2">{it.correct ? "✅" : "❌"}</td>
                  <td className="px-3 py-2">{it.timeSec}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
