// Usage: npm run seed   (needs .env.local with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)
import { readFileSync } from "node:fs";
import { createAdminClient } from "../src/lib/supabase/admin";
import { importQuestions, buildDemoMock } from "../src/lib/importQuestions";
import type { QuestionInput } from "../src/lib/questionSchema";

const SETS = [
  { file: "../data/seed-questions.json", title: "SatGuide Demo Mock 1" },
  { file: "../data/seed-questions-2.json", title: "SatGuide Demo Mock 2" },
];

async function main() {
  const admin = createAdminClient();
  for (const set of SETS) {
    const items = JSON.parse(readFileSync(new URL(set.file, import.meta.url), "utf8")) as QuestionInput[];
    const res = await importQuestions(admin, items);
    console.log(`${set.title}: saved ${res.saved}/${items.length} questions`);
    if (res.errors.length) {
      console.error(res.errors.join("\n"));
      process.exit(1);
    }
    const testId = await buildDemoMock(admin, items, res.ids, set.title);
    console.log(`  mock ready: ${testId}`);
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
