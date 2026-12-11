import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluate } from "../src/lib/calc";
import { gradeAnswer } from "../src/lib/grading";
import { computeStreak } from "../src/lib/streak";
import { buildPlan } from "../src/lib/studyPlan";
import { offerForScore } from "../src/lib/constants";
import { validateQuestion, type QuestionInput } from "../src/lib/questionSchema";
import {
  buildReport, chooseRoute, maxWeight, scaleSection, weakestSkills, type GradedItem,
} from "../src/lib/scoring";

// calculator
assert.equal(evaluate("2+3×4"), 14);
assert.equal(evaluate("(2+3)×4"), 20);
assert.equal(evaluate("-2^2"), -4);
assert.equal(evaluate("2^3^2"), 512);
assert.equal(evaluate("sqrt(16)+1"), 5);
assert.equal(evaluate("1÷0"), null);
assert.equal(evaluate("2+"), null);
assert.equal(evaluate("abc"), null);

// grading
assert.ok(gradeAnswer("mcq", "b", "B"));
assert.ok(!gradeAnswer("mcq", null, "B"));
assert.ok(gradeAnswer("spr", "3/4", "0.75"));
assert.ok(gradeAnswer("spr", " 41 ", "41"));
assert.ok(!gradeAnswer("spr", "42", "41"));

// routing + scoring
assert.equal(chooseRoute(3, 5), "hard");
assert.equal(chooseRoute(2, 5), "easy");
assert.equal(scaleSection(0, 10), 200);
assert.equal(scaleSection(10, 10), 800);
assert.equal(scaleSection(5, 10), 500);

const item = (id: string, d: number, correct: boolean, skill = "S", moduleNo: 1 | 2 = 1): GradedItem => ({
  questionId: id, section: "rw", moduleNo, skill, domain: "D", difficulty: d, correct, timeSec: 30,
});
const perfect = [item("a", 2, true), item("b", 2, true), item("c", 3, true, "S", 2), item("d", 3, true, "S", 2)];
const max = maxWeight([2, 2, 3, 3]);
const rep = buildReport({ route: "hard", items: perfect, maxWeight: max }, { route: "hard", items: perfect, maxWeight: max });
assert.equal(rep.total, 1600);
const none = perfect.map((i) => ({ ...i, correct: false }));
const rep0 = buildReport({ route: "easy", items: none, maxWeight: max }, { route: "easy", items: none, maxWeight: max });
assert.equal(rep0.total, 400);

// easy route cannot reach the top score
const easyPerfect = [item("a", 2, true), item("b", 2, true), item("e", 1, true, "S", 2), item("f", 1, true, "S", 2)];
const repEasy = buildReport({ route: "easy", items: easyPerfect, maxWeight: max }, { route: "easy", items: easyPerfect, maxWeight: max });
assert.ok(repEasy.total < 1600 && repEasy.total > 400, `easy-route total ${repEasy.total}`);

// weakest skills
const w = weakestSkills([item("1", 2, false, "X"), item("2", 2, false, "X"), item("3", 2, true, "Y"), item("4", 2, true, "Z"), item("5", 2, false, "Z")]);
assert.deepEqual(w.map((s) => s.skill), ["X", "Z"]);

// seed data
const slugs = new Set<string>();
let seed: QuestionInput[] = [];
for (const file of ["seed-questions.json", "seed-questions-2.json"]) {
  const set = JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), "utf8")) as QuestionInput[];
  assert.equal(set.length, 24, `${file} should have 24 questions`);
  for (const q of set) {
    const errs = validateQuestion(q);
    assert.deepEqual(errs, [], `${q.slug}: ${errs.join("; ")}`);
    assert.ok(!slugs.has(q.slug), `duplicate slug ${q.slug}`);
    slugs.add(q.slug);
    // difficulty must match the module slot: router = medium, easy = 1, hard = 3
    const expected = q.demo_slot === "m1" ? 2 : q.demo_slot === "easy" ? 1 : 3;
    assert.equal(q.difficulty, expected, `${q.slug}: difficulty does not match slot ${q.demo_slot}`);
  }
  for (const section of ["rw", "math"] as const) {
    const count = (slot: string) => set.filter((q) => q.section === section && q.demo_slot === slot).length;
    assert.equal(count("m1"), 4, `${file} ${section} m1`);
    assert.equal(count("easy"), 4, `${file} ${section} easy`);
    assert.equal(count("hard"), 4, `${file} ${section} hard`);
  }
  seed = seed.concat(set);
}
// validator catches problems
assert.ok(validateQuestion({ ...seed[0], wrong_explanations: {} }).length > 0);
assert.ok(validateQuestion({ ...seed[0], stem: "This will appear on your test" }).length > 0);

// streak
const day = (iso: string) => `${iso}T10:00:00Z`;
const now = new Date("2026-11-28T08:00:00Z");
assert.equal(computeStreak([], now), 0);
assert.equal(computeStreak([day("2026-11-28")], now), 1);
assert.equal(computeStreak([day("2026-11-27"), day("2026-11-26")], now), 2); // yesterday keeps the streak alive
assert.equal(computeStreak([day("2026-11-28"), day("2026-11-27"), day("2026-11-25")], now), 2); // gap breaks it
assert.equal(computeStreak([day("2026-11-20")], now), 0);

// study plan
const p = buildPlan({ targetScore: 1400, testDate: "2026-12-12", latestScore: 1100, weakest: ["Probability", "Transitions"], today: now });
assert.equal(p.weeksLeft, 2);
assert.equal(p.gap, 300);
assert.equal(p.questionsPerWeek, 84); // 70 * 1.2 because the test is close
assert.equal(p.mockEvery, "every week");
assert.ok(p.steps.some((s) => s.includes("Probability")));
assert.equal(buildPlan({ weakest: [], today: now }).weeksLeft, null);
assert.equal(buildPlan({ testDate: "2026-01-01", weakest: [], today: now }).weeksLeft, null); // past date

// offers
assert.equal(offerForScore(1100).key, "group");
assert.equal(offerForScore(1300).key, "course");
assert.equal(offerForScore(1500).key, "one_to_one");

console.log("all logic tests passed");
