export const metadata = { title: "Privacy Policy | SatGuide" };

// DRAFT for review by Afsana Akhi / a lawyer before launch. Fill the [PLACEHOLDERS].
export default function Privacy() {
  const h2 = "mt-6 text-lg font-semibold";
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 leading-relaxed">
      <h1 className="text-2xl font-bold">Privacy Policy</h1>
      <p className="mt-1 text-sm text-slate-500">Last updated: 28 November 2026 (draft)</p>

      <h2 className={h2}>Who we are</h2>
      <p>SatGuide (satguide.app) is operated by [COMPANY NAME]. Contact: [CONTACT EMAIL].</p>

      <h2 className={h2}>What we collect</h2>
      <ul className="list-disc pl-5">
        <li>Account details: name, email, and sign-in method (email or Google).</li>
        <li>Learning data: questions you answer, mock test answers, scores, and time spent.</li>
        <li>Optional details you give us: target score, test date, time zone, budget, and notes when you request a tutor.</li>
        <li>Subscription status. Card details are handled by our payment provider (Paddle) and never stored by us.</li>
      </ul>

      <h2 className={h2}>How we use it</h2>
      <p>To run the app, show your progress and reports, process payments, and respond to tutor requests. We send reminders or marketing emails only if you opt in.</p>

      <h2 className={h2}>Who we share it with</h2>
      <p>
        Service providers that run SatGuide (hosting, database, email and payments). When you request a tutor, we share your request details with the tutoring
        provider you choose (Managed Tutors or Afterbell Academy) so they can contact you. We do not sell your personal data.
      </p>

      <h2 className={h2}>Your choices</h2>
      <p>You can ask us to access, correct or delete your data by emailing [CONTACT EMAIL]. You can unsubscribe from marketing emails at any time.</p>

      <h2 className={h2}>Children</h2>
      <p>If you are under 13 (or the minimum age in your country), please use SatGuide with a parent or guardian.</p>

      <h2 className={h2}>Changes</h2>
      <p>We may update this policy and will change the date above when we do.</p>
    </main>
  );
}
