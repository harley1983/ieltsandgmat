import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { exportBackup, restoreBackup } from "../src/lib/backup";
import { db, type Attempt, type Essay } from "../src/lib/store";

const attempt = (questionId: string, at: number) => ({ questionId, at, day: "2026-12-26", correct: true, response: "A" }) as Attempt;

beforeEach(async () => { await Promise.all(db.tables.map((t) => t.clear())); });

describe("backup", () => {
  it("brings progress back on an empty device", async () => {
    await db.attempts.add(attempt("q1", 1));
    await db.essays.add({ id: "e1", questionId: "w1", at: 2, day: "2026-12-26", text: "essay" } as Essay);
    const file = await exportBackup();
    await Promise.all(db.tables.map((t) => t.clear()));
    expect(await restoreBackup(file)).toEqual({ answers: 1, essays: 1 });
    expect(await db.attempts.count()).toBe(1);
    expect((await db.essays.get("e1"))?.text).toBe("essay");
  });
  it("adds to newer progress without removing or doubling it", async () => {
    await db.attempts.add(attempt("q1", 1));
    const file = await exportBackup();
    await db.attempts.add(attempt("q2", 5));
    expect(await restoreBackup(file)).toEqual({ answers: 0, essays: 0 });
    expect(await db.attempts.count()).toBe(2);
  });
  it("rejects other files", async () => {
    expect(await restoreBackup("not json")).toBeNull();
    expect(await restoreBackup('{"questions":[]}')).toBeNull();
  });
});
