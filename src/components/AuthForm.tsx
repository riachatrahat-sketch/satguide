"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabase = createClient();
  // window is only available in the browser, so build this inside handlers (not during server render).
  const getRedirectTo = () =>
    `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const redirectTo = getRedirectTo();
    setLoading(true);
    setError(null);
    setNotice(null);

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirectTo, data: { full_name: fullName } },
      });
      if (error) setError(error.message);
      else if (!data.session) setNotice("Check your email to confirm your account.");
      else router.push(next);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else { router.push(next); router.refresh(); }
    }
    setLoading(false);
  }

  async function google() {
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: getRedirectTo() },
    });
    if (error) setError(error.message);
  }

  const input = "w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30";

  return (
    <div className="mx-auto mt-16 w-full max-w-sm rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h1 className="text-2xl font-bold">{mode === "signup" ? "Create your free account" : "Welcome back"}</h1>
      <p className="mt-1 text-sm text-slate-600">
        {mode === "signup" ? "Free SAT-style practice and mock tests." : "Log in to continue practising."}
      </p>

      <button onClick={google} type="button"
        className="mt-5 w-full rounded-lg border border-slate-300 py-2 font-medium hover:bg-slate-50">
        Continue with Google
      </button>
      <div className="my-4 text-center text-xs text-slate-400">or use email</div>

      <form onSubmit={onSubmit} className="space-y-3">
        {mode === "signup" && (
          <input className={input} placeholder="Full name" value={fullName}
            onChange={(e) => setFullName(e.target.value)} required />
        )}
        <input className={input} type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input className={input} type="password" placeholder="Password (min 8 characters)" minLength={8}
          value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        {notice && <p className="text-sm text-green-700">{notice}</p>}
        <button disabled={loading}
          className="w-full rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
          {loading ? "Please wait…" : mode === "signup" ? "Sign up" : "Log in"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        {mode === "signup" ? (
          <>Already have an account? <Link className="text-brand underline" href="/login">Log in</Link></>
        ) : (
          <>New here? <Link className="text-brand underline" href="/signup">Create an account</Link></>
        )}
      </p>
    </div>
  );
}
