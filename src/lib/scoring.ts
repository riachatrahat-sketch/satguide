import { ROUTE_THRESHOLD, type Section } from "./constants";

export interface GradedItem {
  questionId: string;
  section: Section;
  moduleNo: 1 | 2;
  skill: string;
  domain: string;
  difficulty: number;
  correct: boolean;
  timeSec: number;
}

// Harder questions are worth more in the estimate.
const WEIGHT: Record<number, number> = { 1: 1, 2: 1.5, 3: 2 };
export const weightOf = (difficulty: number) => WEIGHT[difficulty] ?? 1.5;

export function chooseRoute(correct: number, total: number): "easy" | "hard" {
  return total > 0 && correct / total >= ROUTE_THRESHOLD ? "hard" : "easy";
}

export function weightedEarned(items: GradedItem[]): number {
  return items.reduce((sum, it) => sum + (it.correct ? weightOf(it.difficulty) : 0), 0);
}

export function maxWeight(difficulties: number[]): number {
  return difficulties.reduce((sum, d) => sum + weightOf(d), 0);
}

/** Section estimate on the 200-800 scale, rounded to the nearest 10. This is an ESTIMATE, not an official score. */
export function scaleSection(earned: number, max: number): number {
  if (max <= 0) return 200;
  const f = Math.min(1, Math.max(0, earned / max));
  return Math.round((200 + 600 * f) / 10) * 10;
}

export interface SkillStat {
  skill: string;
  domain: string;
  section: Section;
  correct: number;
  total: number;
  accuracy: number;
}

export function skillStats(items: GradedItem[]): SkillStat[] {
  const map = new Map<string, SkillStat>();
  for (const it of items) {
    const key = `${it.section}|${it.skill}`;
    const s = map.get(key) ?? { skill: it.skill, domain: it.domain, section: it.section, correct: 0, total: 0, accuracy: 0 };
    s.total += 1;
    if (it.correct) s.correct += 1;
    map.set(key, s);
  }
  const list = [...map.values()];
  list.forEach((s) => (s.accuracy = s.total ? s.correct / s.total : 0));
  return list;
}

/** The weakest skills: lowest accuracy first, ties broken by more questions seen. Skills answered 100% correctly are skipped. */
export function weakestSkills(items: GradedItem[], limit = 3): SkillStat[] {
  return skillStats(items)
    .filter((s) => s.accuracy < 1)
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total)
    .slice(0, limit);
}

export interface SectionInput {
  route: "easy" | "hard";
  items: GradedItem[]; // module 1 + module 2 actually taken
  maxWeight: number; // module 1 + HARD module 2 weights
}

export function buildReport(rw: SectionInput, math: SectionInput) {
  const sec = (s: SectionInput) => {
    const correct = s.items.filter((i) => i.correct).length;
    const avgTime = s.items.length ? Math.round(s.items.reduce((a, i) => a + i.timeSec, 0) / s.items.length) : 0;
    return {
      route: s.route,
      score: scaleSection(weightedEarned(s.items), s.maxWeight),
      correct,
      total: s.items.length,
      avgTimeSec: avgTime,
    };
  };
  const rwR = sec(rw);
  const mathR = sec(math);
  const all = [...rw.items, ...math.items];
  return {
    total: rwR.score + mathR.score,
    sections: { rw: rwR, math: mathR },
    skills: skillStats(all),
    weakest: weakestSkills(all, 3),
    items: all.map((i) => ({
      questionId: i.questionId,
      section: i.section,
      moduleNo: i.moduleNo,
      skill: i.skill,
      correct: i.correct,
      timeSec: i.timeSec,
    })),
  };
}
