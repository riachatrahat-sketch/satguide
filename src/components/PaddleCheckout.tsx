"use client";

import { useEffect, useState } from "react";

declare global {
  interface Window {
    Paddle?: {
      Environment: { set: (env: string) => void };
      Initialize: (opts: { token: string }) => void;
      Checkout: { open: (opts: Record<string, unknown>) => void };
    };
  }
}

export default function PaddleCheckout(props: { priceId?: string; email: string; userId: string; label: string }) {
  const [ready, setReady] = useState(false);
  const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;

  useEffect(() => {
    if (!token) return;
    const init = () => {
      if (!window.Paddle) return;
      if (process.env.NEXT_PUBLIC_PADDLE_ENV !== "production") window.Paddle.Environment.set("sandbox");
      window.Paddle.Initialize({ token });
      setReady(true);
    };
    if (window.Paddle) return init();
    const s = document.createElement("script");
    s.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
    s.async = true;
    s.onload = init;
    document.body.appendChild(s);
  }, [token]);

  if (!token || !props.priceId) {
    return (
      <button disabled className="w-full rounded-lg bg-slate-200 py-2 font-semibold text-slate-500">
        Payments not set up yet
      </button>
    );
  }
  return (
    <button
      disabled={!ready}
      onClick={() =>
        window.Paddle?.Checkout.open({
          items: [{ priceId: props.priceId, quantity: 1 }],
          customer: { email: props.email },
          customData: { user_id: props.userId },
          settings: { successUrl: `${window.location.origin}/dashboard?upgraded=1` },
        })
      }
      className="w-full rounded-lg bg-brand py-2 font-semibold text-white disabled:opacity-60"
    >
      {props.label}
    </button>
  );
}
