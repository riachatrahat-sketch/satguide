export interface PlanInput {
  targetScore?: number | null;
  testDate?: string | null; // YYYY-MM-DD
  latestScore?: number | null;
  weakest: string[]; // skill names, weakest first
  today?: Date;
}

export interface Plan {
  weeksLeft: number | null;
  gap: number | null;
  questionsPerWeek: number;
  mockEvery: string;
  focus: string[];
  steps: string[];
}

/** A simple, honest study plan from the student's target, test date and weak skills. */
export function buildPlan(input: PlanInput): Plan {
  const today = input.today ?? new Date();
  let weeksLeft: number | null = null;
  if (input.testDate) {
    const ms = new Date(input.testDate + "T00:00:00Z").getTime() - today.getTime();
    weeksLeft = ms > 0 ? Math.max(1, Math.ceil(ms / (7 * 24 * 3600 * 1000))) : null;
  }
  const gap = input.targetScore && input.latestScore ? Math.max(0, input.targetScore - input.latestScore) : null;

  let questionsPerWeek = 40;
  if (gap !== null) questionsPerWeek = gap >= 200 ? 70 : gap >= 100 ? 50 : 30;
  if (weeksLeft !== null && weeksLeft <= 3) questionsPerWeek = Math.round(questionsPerWeek * 1.2);

  const mockEvery = weeksLeft !== null && weeksLeft <= 3 ? "every week" : "every 2 weeks";
  const focus = input.weakest.slice(0, 3);

  const steps: string[] = [];
  if (!input.latestScore) steps.push("Take a full mock test first. It gives you a starting score and finds your weak skills.");
  if (focus.length) steps.push(`Spend about half of your practice on your weakest skills: ${focus.join(", ")}.`);
  steps.push(`Aim for about ${questionsPerWeek} practice questions per week, a little each day.`);
  steps.push("After every wrong answer, read the full solution and try that question again after a few days (see Mistake log).");
  steps.push(`Take a full timed mock ${mockEvery} and compare your skill report.`);
  if (weeksLeft !== null) steps.push(`You have about ${weeksLeft} week${weeksLeft > 1 ? "s" : ""} until your test.`);
  else steps.push("Add your test date in Settings to get a plan that counts down to it.");

  return { weeksLeft, gap, questionsPerWeek, mockEvery, focus, steps };
}
