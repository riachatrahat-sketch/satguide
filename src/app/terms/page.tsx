export const metadata = { title: "Terms of Service | SatGuide" };

// DRAFT for review by Afsana Akhi / a lawyer before launch. Fill the [PLACEHOLDERS].
export default function Terms() {
  const h2 = "mt-6 text-lg font-semibold";
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 leading-relaxed">
      <h1 className="text-2xl font-bold">Terms of Service</h1>
      <p className="mt-1 text-sm text-slate-500">Last updated: 28 November 2026 (draft)</p>

      <h2 className={h2}>Using SatGuide</h2>
      <p>SatGuide provides SAT-style practice questions, solutions and mock tests. By creating an account you agree to these terms. Keep your login private and do not copy, resell or scrape our content.</p>

      <h2 className={h2}>Practice material and scores</h2>
      <p>
        Our questions are original and written in the style of the Digital SAT. Scores are practice estimates and are not official SAT scores.
        We do not promise any score improvement or that any question will appear on a real test.
      </p>

      <h2 className={h2}>Not affiliated with College Board</h2>
      <p>SAT® is a trademark of College Board, which is not affiliated with this app.</p>

      <h2 className={h2}>Free and paid plans</h2>
      <p>
        The free plan has daily and mock-test limits. Paid subscriptions renew until cancelled and are billed by our payment provider, Paddle.
        Refund and cancellation terms: [REFUND POLICY].
      </p>

      <h2 className={h2}>Tutoring</h2>
      <p>One-to-one tutoring is delivered by independent providers (Managed Tutors or Afterbell Academy). Their own terms and prices apply to tutoring sessions.</p>

      <h2 className={h2}>Liability</h2>
      <p>SatGuide is provided &quot;as is&quot;. To the extent the law allows, we are not liable for indirect losses or for test results.</p>

      <h2 className={h2}>Contact</h2>
      <p>[COMPANY NAME], [CONTACT EMAIL].</p>
    </main>
  );
}
