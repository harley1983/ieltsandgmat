import { z } from "zod";
import type { Question } from "./schema";

const normal = (s: string) => s.trim().toLowerCase().replace(/[.,;:!?]+$/, "").replace(/\s+/g, " ");

/** Multipart answers are stored as letters joined by "|", e.g. "A|B|A". */
export function isCorrect(q: Question, response: string): boolean {
  if (q.type === "multipart") {
    const given = response.split("|");
    return q.parts!.every((p, i) => given[i] === p.answer);
  }
  if (q.type === "text") return [q.answer!, ...(q.accept ?? [])].some((a) => normal(a) === normal(response));
  return response === q.answer;
}

export function isAnswered(q: Question, response: string | undefined): boolean {
  if (!response?.trim()) return false;
  if (q.type !== "multipart") return true;
  const given = response.split("|");
  return q.parts!.every((_, i) => !!given[i]);
}

/** Skill runs on the 1 to 5 difficulty scale. A correct answer to a harder question moves it more. */
export function updateSkill(skill: number, difficulty: number, correct: boolean): number {
  const expected = 1 / (1 + Math.exp((difficulty - skill) * 1.2));
  const next = skill + 0.6 * ((correct ? 1 : 0) - expected);
  return Math.min(5, Math.max(1, next));
}

/** Unseen questions first, then the one whose difficulty is closest to the current skill. */
export function pickNext(pool: Question[], skill: number, seen: Map<string, number>): Question | undefined {
  return [...pool].sort(
    (a, b) =>
      (seen.get(a.id) ?? 0) - (seen.get(b.id) ?? 0) ||
      Math.abs(a.difficulty - skill) - Math.abs(b.difficulty - skill) ||
      a.id.localeCompare(b.id),
  )[0];
}

/** IELTS overall and section rounding: nearest half band, with .25 and .75 rounding up. */
export const roundBand = (x: number) => Math.round(x * 2) / 2;

// Approximate raw score out of 40 to band, as published by IELTS as a guide.
const RAW: Record<"listening" | "reading", [number, number][]> = {
  listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4]],
  reading: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4]],
};

export function bandFromAccuracy(section: "listening" | "reading", correct: number, total: number): number | null {
  if (total < 10) return null;
  const raw = Math.round((correct / total) * 40);
  return RAW[section].find(([min]) => raw >= min)?.[1] ?? 3.5;
}

/** A rough GMAT total from practice accuracy. GMAC does not publish its algorithm. */
export function estimateGmat(sections: { correct: number; total: number; avgDifficulty: number }[]) {
  if (sections.length < 3 || sections.some((s) => s.total < 5)) return null;
  const sum = sections.reduce((acc, s) => {
    const level = (s.correct / s.total) * 0.8 + ((s.avgDifficulty - 1) / 4) * 0.2;
    return acc + 60 + level * 30;
  }, 0);
  const raw = 205 + ((sum - 180) / 90) * 600;
  const onScale = (x: number) => Math.min(805, Math.max(205, Math.round((x - 5) / 10) * 10 + 5));
  return { mid: onScale(raw), low: onScale(raw - 50), high: onScale(raw + 50) };
}

const criterion = z.number().min(0).max(9).multipleOf(0.5);
export const feedbackSchema = z.object({
  id: z.string(),
  bands: z.object({ task: criterion, coherence: criterion, lexis: criterion, grammar: criterion }),
  errors: z.array(z.object({ quote: z.string(), fix: z.string(), why: z.string() })).max(20),
  summary: z.string(),
  rewrite: z.string(),
});
export type Feedback = z.infer<typeof feedbackSchema>;

export const FEEDBACK_REQUEST = "EXAMPREP-ESSAY-1";
export const FEEDBACK_RESULT = "EXAMPREP-FEEDBACK-1";

export function buildFeedbackRequest(e: { id: string; task: 1 | 2; prompt: string; data?: string; essay: string }) {
  return `${FEEDBACK_REQUEST}\n${JSON.stringify(e)}`;
}

export function parseFeedback(text: string): Feedback | null {
  const at = text.indexOf(FEEDBACK_RESULT);
  if (at < 0) return null;
  try {
    return feedbackSchema.parse(JSON.parse(text.slice(at + FEEDBACK_RESULT.length).trim()));
  } catch {
    return null;
  }
}

/** A task band is the mean of the four criteria, rounded down to a half band (a cautious estimate). */
export const taskBand = (b: Feedback["bands"]) => Math.floor(((b.task + b.coherence + b.lexis + b.grammar) / 4) * 2) / 2;

/** Task 2 counts twice as much as Task 1. */
export function writingBand(task1: number | null, task2: number | null) {
  if (task1 == null || task2 == null) return task2 ?? task1;
  return roundBand((task1 + 2 * task2) / 3);
}

export const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
