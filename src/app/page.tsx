import Link from "next/link";

const FAQ = [
  ["Is SatGuide free?", "Yes. You get free SAT-style practice questions every day, step-by-step solutions, and one full timed mock test. A paid plan removes the limits."],
  ["Are these real SAT questions?", "No. Every question is original, written for SatGuide in the style of the Digital SAT. We never use leaked or reconstructed real test questions."],
  ["How does the mock test work?", "It follows the Digital SAT format: Reading & Writing (two 32-minute modules) then Math (two 35-minute modules). Your second module in each section adapts to how you do on the first."],
  ["How is my score calculated?", "You get an estimate on the 400–1600 scale plus a weak-topic report. It is a practice estimate, not an official score."],
  ["Does it work on my phone?", "Yes. SatGuide runs in your browser on phones, tablets and laptops."],
  ["Can I work with a human tutor?", "Yes. From your score report you can request a one-to-one tutor through Managed Tutors or Afterbell Academy."],
];

export default function Home() {
  return (
    <main>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-4xl font-extrabold sm:text-5xl">SatGuide: SAT Practice &amp; Mock Tests</h1>
        <p className="mt-4 text-lg text-slate-600">
          Free SAT-style questions, step-by-step solutions and timed Digital SAT mock tests, built for students around the world.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/signup" className="rounded-lg bg-brand px-6 py-3 font-semibold text-white">Start free</Link>
          <Link href="/pricing" className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold">See pricing</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-4 sm:grid-cols-3">
        {[
          ["Practice by topic", "Filter Reading & Writing and Math questions by topic and difficulty."],
          ["Understand every answer", "Each solution explains the right answer and why every wrong option is wrong."],
          ["Real exam timing", "Full mock tests with an on-screen timer, flag for review and a Math calculator."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
            <h2 className="font-bold">{t}</h2>
            <p className="mt-1 text-sm text-slate-600">{d}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto mt-14 max-w-2xl px-4">
        <h2 className="text-2xl font-bold">Frequently asked questions</h2>
        <div className="mt-4 space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-2 text-sm text-slate-700">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
