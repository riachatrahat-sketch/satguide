import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function SiteNav() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let isAdmin = false;
  if (user) {
    const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    isAdmin = data?.role === "admin";
  }
  const link = "rounded-md px-2 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100";
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 px-4 py-3">
        <Link href="/" className="mr-3 text-lg font-extrabold text-brand">SatGuide</Link>
        {user ? (
          <>
            <Link className={link} href="/practice">Practice</Link>
            <Link className={link} href="/mock">Mock tests</Link>
            <Link className={link} href="/mistakes">Mistakes</Link>
            <Link className={link} href="/plan">Plan</Link>
            <Link className={link} href="/pricing">Pricing</Link>
            <Link className={link} href="/tutor">Book a tutor</Link>
            {isAdmin && <Link className={link} href="/admin">Admin</Link>}
            <Link className={`${link} ml-auto`} href="/dashboard">Dashboard</Link>
          </>
        ) : (
          <>
            <Link className={link} href="/pricing">Pricing</Link>
            <Link className={`${link} ml-auto`} href="/login">Log in</Link>
            <Link className="rounded-md bg-brand px-3 py-1 text-sm font-semibold text-white" href="/signup">Sign up free</Link>
          </>
        )}
      </nav>
    </header>
  );
}
