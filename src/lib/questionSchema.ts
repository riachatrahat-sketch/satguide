export interface QuestionInput {
  slug: string;
  section: "rw" | "math";
  domain: string;
  skill: string;
  difficulty: 1 | 2 | 3;
  question_type: "mcq" | "spr";
  passage?: string | null;
  stem: string;
  choices?: { id: string; text: string }[] | null;
  correct_answer: string;
  explanation: string;
  wrong_explanations?: Record<string, string>;
  source?: "original" | "licensed";
  demo_slot?: "m1" | "easy" | "hard";
}

// The brief forbids claiming a question will show up on the real test.
const FORBIDDEN_CLAIMS = /(will|guaranteed to|going to)\s+(appear|repeat|come)\b/i;

export function validateQuestion(q: Partial<QuestionInput>): string[] {
  const errors: string[] = [];
  const need = (cond: boolean, msg: string) => {
    if (!cond) errors.push(msg);
  };
  need(!!q.slug && /^[a-z0-9-]+$/.test(q.slug), "slug must be lowercase letters, digits, dashes");
  need(q.section === "rw" || q.section === "math", "section must be rw or math");
  need(!!q.domain, "domain required");
  need(!!q.skill, "skill required");
  need(q.difficulty === 1 || q.difficulty === 2 || q.difficulty === 3, "difficulty must be 1, 2 or 3");
  need(q.question_type === "mcq" || q.question_type === "spr", "question_type must be mcq or spr");
  need(!!q.stem?.trim(), "stem required");
  need(!!q.explanation?.trim(), "explanation required");
  need(!!q.correct_answer?.trim(), "correct_answer required");
  need(!q.source || q.source === "original" || q.source === "licensed", "source must be original or licensed");

  if (q.question_type === "mcq") {
    const ids = (q.choices ?? []).map((c) => c.id);
    need(ids.length >= 2 && ids.length <= 6, "mcq needs 2-6 choices");
    need(new Set(ids).size === ids.length, "choice ids must be unique");
    need(!!q.correct_answer && ids.includes(q.correct_answer), "correct_answer must match a choice id");
    const wrong = ids.filter((id) => id !== q.correct_answer);
    for (const id of wrong) {
      need(!!q.wrong_explanations?.[id]?.trim(), `wrong_explanations missing for option ${id} (every wrong option needs a reason)`);
    }
  }

  const all = [q.passage, q.stem, q.explanation, ...(q.choices ?? []).map((c) => c.text)].join(" ");
  need(!FORBIDDEN_CLAIMS.test(all), "must not claim a question will appear on the real test");
  return errors;
}
