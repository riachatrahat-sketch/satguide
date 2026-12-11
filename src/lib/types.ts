import type { Section } from "./constants";

/** A question as students see it. It never includes the answer or explanation. */
export interface PublicQuestion {
  id: string;
  section: Section;
  domain: string;
  skill: string;
  difficulty: number;
  question_type: "mcq" | "spr";
  passage: string | null;
  stem: string;
  choices: { id: string; text: string }[] | null;
}

export const PUBLIC_QUESTION_COLUMNS = "id,section,domain,skill,difficulty,question_type,passage,stem,choices";
