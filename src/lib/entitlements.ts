import type { SupabaseClient } from "@supabase/supabase-js";
import { FREE_DAILY_QUESTIONS, FREE_MOCKS } from "./constants";

export interface Entitlements {
  isPaid: boolean;
  practiceUsedToday: number;
  practiceRemainingToday: number; // Infinity for paid users
  mocksStarted: number;
  mocksRemaining: number; // Infinity for paid users
}

export async function getEntitlements(supabase: SupabaseClient, userId: string): Promise<Entitlements> {
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const [{ data: sub }, { count: used }, { count: mocks }] = await Promise.all([
    supabase.from("subscriptions").select("status,current_period_end").eq("user_id", userId).maybeSingle(),
    supabase.from("practice_attempts").select("id", { count: "exact", head: true })
      .eq("user_id", userId).gte("created_at", startOfDay.toISOString()),
    supabase.from("mock_sessions").select("id", { count: "exact", head: true }).eq("user_id", userId),
  ]);

  const periodOk = !sub?.current_period_end || new Date(sub.current_period_end) > new Date();
  const isPaid = !!sub && ["active", "trialing"].includes(sub.status) && periodOk;
  const practiceUsedToday = used ?? 0;
  const mocksStarted = mocks ?? 0;

  return {
    isPaid,
    practiceUsedToday,
    practiceRemainingToday: isPaid ? Infinity : Math.max(0, FREE_DAILY_QUESTIONS - practiceUsedToday),
    mocksStarted,
    mocksRemaining: isPaid ? Infinity : Math.max(0, FREE_MOCKS - mocksStarted),
  };
}
