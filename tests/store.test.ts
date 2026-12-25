import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { SAMPLE_BANK } from "../src/lib/content";
import { db, submitSession, type ActiveSession } from "../src/lib/store";

describe("submitSession", () => {
  it("records each question once even if submitted twice", async () => {
    const questions = SAMPLE_BANK.questions.slice(0, 2);
    const session: ActiveSession = {
      key: "k", ids: questions.map((q) => q.id), index: 1, responses: { "g-q-01": "B" }, flags: [],
      seconds: {}, skill: 2.5, size: 2, secondsLeft: null, submitted: false,
    };
    await db.sessions.put(session);
    await Promise.all([submitSession(session, questions), submitSession(session, questions)]);
    const attempts = await db.attempts.toArray();
    expect(attempts.map((a) => a.correct)).toEqual([true, false]);
  });
});
