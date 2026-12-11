import type { SupabaseClient } from "@supabase/supabase-js";
import { MODULE_SECONDS, STAGES, type Section } from "./constants";

export interface SessionRow {
  id: string;
  user_id: string;
  test_id: string;
  status: string;
  stage: number;
  module_started_at: string;
  rw_route: string | null;
  math_route: string | null;
}

export interface CurrentModule {
  section: Section;
  moduleNo: 1 | 2;
  variant: string;
  moduleId: string;
  questionIds: string[];
  secondsLeft: number;
}

/** Works out which module a session is on, and how many seconds remain (the server owns the clock). */
export async function getCurrentModule(client: SupabaseClient, s: SessionRow): Promise<CurrentModule | null> {
  const def = STAGES[s.stage];
  if (!def) return null;
  const variant = def.module === 1 ? "router" : def.section === "rw" ? s.rw_route : s.math_route;
  if (!variant) return null;

  const { data: mod } = await client
    .from("mock_modules")
    .select("id,question_ids")
    .eq("test_id", s.test_id)
    .eq("section", def.section)
    .eq("module_no", def.module)
    .eq("variant", variant)
    .single();
  if (!mod) return null;

  const elapsed = (Date.now() - new Date(s.module_started_at).getTime()) / 1000;
  return {
    section: def.section,
    moduleNo: def.module,
    variant,
    moduleId: mod.id,
    questionIds: mod.question_ids as string[],
    secondsLeft: Math.max(0, Math.round(MODULE_SECONDS[def.section] - elapsed)),
  };
}
