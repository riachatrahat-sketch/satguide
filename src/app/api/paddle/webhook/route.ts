import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

function verify(raw: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(";").map((p) => p.split("=") as [string, string]));
  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false; // reject old/replayed requests
  const expected = crypto.createHmac("sha256", secret).update(`${ts}:${raw}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(h1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not configured" }, { status: 503 });

  const raw = await req.text(); // must be the exact raw body for signature verification
  if (!verify(raw, req.headers.get("paddle-signature"), secret)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(raw);
  if (typeof event.event_type === "string" && event.event_type.startsWith("subscription.")) {
    const d = event.data;
    const userId = d?.custom_data?.user_id;
    if (userId) {
      const priceId = d.items?.[0]?.price?.id;
      const plan =
        priceId && priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_YEARLY ? "yearly"
        : priceId && priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_MONTHLY ? "monthly" : null;
      const admin = createAdminClient();
      await admin.from("subscriptions").upsert({
        user_id: userId,
        status: d.status,
        plan,
        provider: "paddle",
        provider_customer_id: d.customer_id ?? null,
        provider_subscription_id: d.id ?? null,
        current_period_end: d.current_billing_period?.ends_at ?? null,
        updated_at: new Date().toISOString(),
      });
    }
  }
  return NextResponse.json({ ok: true });
}
