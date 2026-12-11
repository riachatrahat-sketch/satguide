import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getEntitlements } from "@/lib/entitlements";
import { FREE_DAILY_QUESTIONS, FREE_MOCKS, PLANS } from "@/lib/constants";
import PaddleCheckout from "@/components/PaddleCheckout";
import ParentShare from "@/components/ParentShare";

export const metadata = { title: "Pricing | SatGuide" };

export default async function PricingPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const ent = user ? await getEntitlements(supabase, user.id) : null;

  const priceIds: Record<string, string | undefined> = {
    monthly: process.env.NEXT_PUBLIC_PADDLE_PRICE_MONTHLY,
    yearly: process.env.NEXT_PUBLIC_PADDLE_PRICE_YEARLY,
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-center text-3xl font-extrabold">Start free. Upgrade when you are ready.</h1>
      <p className="mt-2 text-center text-slate-600">Free practice and a full mock test, no card needed.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
          <h2 className="text-lg font-bold">Free</h2>
          <p className="mt-1 text-2xl font-extrabold">$0</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            <li>✓ {FREE_DAILY_QUESTIONS} practice questions per day</li>
            <li>✓ {FREE_MOCKS} full timed mock test</li>
            <li>✓ Step-by-step solutions</li>
            <li>✓ Score and weak-topic report</li>
          </ul>
          {!user && <Link href="/signup" className="mt-5 block rounded-lg border border-slate-300 py-2 text-center font-semibold">Sign up free</Link>}
        </div>

        {PLANS.map((p) => (
          <div key={p.id} className={`rounded-2xl bg-white p-6 ring-1 ${p.id === "yearly" ? "ring-2 ring-brand" : "ring-slate-200"}`}>
            <h2 className="text-lg font-bold">{p.name}</h2>
            <p className="mt-1 text-2xl font-extrabold">{p.priceLabel}</p>
            <p className="text-xs text-slate-500">{p.note}</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>✓ Unlimited practice questions</li>
              <li>✓ Unlimited mock tests</li>
              <li>✓ Everything in Free</li>
            </ul>
            <div className="mt-5">
              {ent?.isPaid ? (
                <p className="text-center text-sm font-semibold text-green-700">You are subscribed</p>
              ) : user ? (
                <PaddleCheckout priceId={priceIds[p.id]} email={user.email ?? ""} userId={user.id} label={`Choose ${p.name}`} />
              ) : (
                <Link href="/signup" className="block rounded-lg bg-brand py-2 text-center font-semibold text-white">Sign up to subscribe</Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {user && !ent?.isPaid && (
        <div className="mt-6 text-center"><ParentShare /></div>
      )}

      <p className="mt-8 text-center text-sm text-slate-600">
        Prefer a human? Book one-to-one tutoring from your score report, or <Link href="/tutor" className="text-brand underline">request a tutor now</Link>.
      </p>
    </main>
  );
}
