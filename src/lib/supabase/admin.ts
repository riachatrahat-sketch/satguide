import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// SERVER ONLY. Uses the service-role key, which bypasses Row Level Security.
// Never import this file from a client component.
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
