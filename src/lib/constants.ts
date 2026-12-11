export type Section = "rw" | "math";

export const SECTION_LABEL: Record<Section, string> = {
  rw: "Reading & Writing",
  math: "Math",
};

export const DIFFICULTY_LABEL: Record<number, string> = { 1: "Easy", 2: "Medium", 3: "Hard" };

// Digital SAT timing per module (matches the brief).
export const MODULE_SECONDS: Record<Section, number> = { rw: 32 * 60, math: 35 * 60 };

// Module 1 accuracy at/above this routes the student to the harder module 2.
export const ROUTE_THRESHOLD = 0.6;

// Order of a full mock: stage index -> section + module number.
export const STAGES: { section: Section; module: 1 | 2 }[] = [
  { section: "rw", module: 1 },
  { section: "rw", module: 2 },
  { section: "math", module: 1 },
  { section: "math", module: 2 },
];

// Free tier limits (brief: "e.g. 1-2 free mocks and a daily question cap"). Afsana can change these.
export const FREE_DAILY_QUESTIONS = 10;
export const FREE_MOCKS = 1;
export const FREE_DAILY_DOUBTS = 3; // AI doubt-solving questions per day on the free plan

// Score-based suggestion shown on the report (from the brief): under 1200 group class, 1200-1400 course, 1400+ one-to-one.
export function offerForScore(total: number): { key: "group" | "course" | "one_to_one"; title: string; text: string } {
  if (total < 1200) return { key: "group", title: "A group class could be a great fit", text: "Small group classes build the basics and keep you on schedule." };
  if (total < 1400) return { key: "course", title: "A structured course could take you further", text: "A course gives you a clear path through the skills that matter most." };
  return { key: "one_to_one", title: "One-to-one tutoring can polish the last points", text: "A tutor can target the exact question types still costing you points." };
}

export const DOMAINS: Record<Section, string[]> = {
  rw: ["Craft and Structure", "Information and Ideas", "Standard English Conventions", "Expression of Ideas"],
  math: ["Algebra", "Advanced Math", "Problem-Solving and Data Analysis", "Geometry and Trigonometry"],
};

// PLACEHOLDER prices for display only. Real prices are set in Paddle; Afsana Akhi decides them.
export const PLANS = [
  { id: "monthly", name: "Monthly", priceLabel: "$—/month", note: "Cancel anytime", priceEnv: "NEXT_PUBLIC_PADDLE_PRICE_MONTHLY" },
  { id: "yearly", name: "Yearly", priceLabel: "$—/year", note: "Best value", priceEnv: "NEXT_PUBLIC_PADDLE_PRICE_YEARLY" },
] as const;
