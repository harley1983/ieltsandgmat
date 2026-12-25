import Dexie, { type EntityTable } from "dexie";
import { SAMPLE_BANK } from "./content";
import { DEFAULT_SETTINGS, dayKey, type Settings } from "./plan";
import type { Bank, Passage, Question } from "./schema";
import { isCorrect, updateSkill, type Feedback } from "./scoring";

export type Attempt = {
  id?: number; questionId: string; exam: Question["exam"]; section: Question["section"]; topic: string;
  difficulty: number; response: string; correct: boolean; seconds: number; at: number; day: string;
};
export type Draft = { questionId: string; text: string; seconds: number; updatedAt: number };
export type Essay = {
  id: string; questionId: string; task: 1 | 2; text: string; seconds: number; at: number; day: string; feedback?: Feedback;
};
export type ActiveSession = {
  key: string; ids: string[]; index: number; responses: Record<string, string>; flags: string[];
  seconds: Record<string, number>; skill: number; size: number; secondsLeft: number | null; submitted: boolean;
};
type ImportedPassage = Passage & { id: string };

export const db = new Dexie("exam-practice") as Dexie & {
  attempts: EntityTable<Attempt, "id">;
  drafts: EntityTable<Draft, "questionId">;
  essays: EntityTable<Essay, "id">;
  sessions: EntityTable<ActiveSession, "key">;
  settings: EntityTable<Settings & { key: string }, "key">;
  questions: EntityTable<Question, "id">;
  passages: EntityTable<ImportedPassage, "id">;
};
db.version(1).stores({
  attempts: "++id, questionId, day", drafts: "questionId", essays: "id, questionId, day",
  sessions: "key", settings: "key", questions: "id", passages: "id",
});

export async function loadSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...(await db.settings.get("main")) };
}
export async function saveSettings(patch: Partial<Settings>) {
  const next = { ...(await loadSettings()), ...patch, key: "main" };
  await db.settings.put(next);
  localStorage.setItem("theme", next.theme);
}

export async function loadBank(): Promise<Bank> {
  const [questions, passages] = await Promise.all([db.questions.toArray(), db.passages.toArray()]);
  const own = new Set(questions.map((q) => q.id));
  return {
    questions: [...SAMPLE_BANK.questions.filter((q) => !own.has(q.id)), ...questions],
    passages: { ...SAMPLE_BANK.passages, ...Object.fromEntries(passages.map((p) => [p.id, p])) },
  };
}

export async function saveImport(bank: Bank) {
  await db.transaction("rw", db.questions, db.passages, async () => {
    await db.questions.bulkPut(bank.questions);
    await db.passages.bulkPut(Object.entries(bank.passages).map(([id, p]) => ({ ...p, id })));
  });
}

/** Grades a finished session and records one attempt per answered or skipped question. */
export async function submitSession(session: ActiveSession, questions: Question[], now = new Date()) {
  await db.transaction("rw", db.attempts, db.sessions, async () => {
    const stored = await db.sessions.get(session.key);
    if (stored?.submitted) return; // a double tap must not record the set twice
    await db.attempts.bulkAdd(
      questions.map((q) => {
        const response = session.responses[q.id] ?? "";
        return {
          questionId: q.id, exam: q.exam, section: q.section, topic: q.topic, difficulty: q.difficulty,
          response, correct: isCorrect(q, response), seconds: session.seconds[q.id] ?? 0,
          at: now.getTime(), day: dayKey(now),
        };
      }),
    );
    await db.sessions.put({ ...session, submitted: true });
  });
}

export function skillFrom(attempts: Attempt[], exam: string, section: string): number {
  return attempts
    .filter((a) => a.exam === exam && a.section === section)
    .reduce((s, a) => updateSkill(s, a.difficulty, a.correct), 2.5);
}
