import { z } from "zod";
import { db } from "./store";

/* A backup is one JSON file with everything saved on this device. Restoring adds to what is
   already there, so it can never remove progress. */
const rows = <T extends z.ZodRawShape>(shape: T) => z.array(z.looseObject(shape));
const BackupSchema = z.object({
  format: z.literal("exam-practice-backup"),
  attempts: rows({ questionId: z.string(), at: z.number(), day: z.string(), correct: z.boolean(), response: z.string() }),
  essays: rows({ id: z.string(), questionId: z.string(), at: z.number(), day: z.string(), text: z.string() }),
  drafts: rows({ questionId: z.string(), text: z.string(), updatedAt: z.number() }),
  sessions: rows({ key: z.string(), ids: z.array(z.string()) }),
  settings: rows({ key: z.string() }),
  questions: rows({ id: z.string() }),
  passages: rows({ id: z.string() }),
});
const TABLES = ["attempts", "essays", "drafts", "sessions", "settings", "questions", "passages"] as const;

export async function exportBackup(now = new Date()): Promise<string> {
  const data = await Promise.all(TABLES.map((name) => db.table(name).toArray()));
  return JSON.stringify({ format: "exam-practice-backup", exportedAt: now.toISOString(), ...Object.fromEntries(TABLES.map((name, i) => [name, data[i]])) });
}

/** Returns how many answers and essays were new, or null when the file is not a backup. */
export async function restoreBackup(text: string): Promise<{ answers: number; essays: number } | null> {
  let json: unknown;
  try { json = JSON.parse(text); } catch { return null; }
  const parsed = BackupSchema.safeParse(json);
  if (!parsed.success) return null;
  // the schema checks the fields that matter; the rest is carried over unchanged
  const b = parsed.data as unknown as Record<(typeof TABLES)[number], Record<string, never>[]>;
  return db.transaction("rw", TABLES.map((name) => db.table(name)), async () => {
    const seen = new Set((await db.attempts.toArray()).map((a) => `${a.questionId}@${a.at}`));
    const fresh = (b.attempts as unknown as { id?: number; questionId: string; at: number }[])
      .filter((a) => !seen.has(`${a.questionId}@${a.at}`))
      .map((a) => { const copy = { ...a }; delete copy.id; return copy; });
    await db.table("attempts").bulkAdd(fresh);

    let essays = 0;
    for (const e of b.essays as unknown as { id: string; feedback?: unknown }[]) {
      const mine = await db.essays.get(e.id);
      if (!mine) essays++;
      if (!mine || (!mine.feedback && e.feedback)) await db.table("essays").put(e);
    }
    for (const d of b.drafts as unknown as { questionId: string; updatedAt: number }[]) {
      const mine = await db.drafts.get(d.questionId);
      if (!mine || mine.updatedAt < d.updatedAt) await db.table("drafts").put(d);
    }
    for (const s of b.sessions as unknown as { key: string }[]) if (!(await db.sessions.get(s.key))) await db.table("sessions").add(s);
    await db.table("settings").bulkPut(b.settings);
    await db.table("questions").bulkPut(b.questions);
    await db.table("passages").bulkPut(b.passages);
    return { answers: fresh.length, essays };
  });
}
