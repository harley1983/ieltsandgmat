import { describe, expect, it } from "vitest";
import { badges, level, mood, progress } from "../src/lib/game";
import type { Attempt, Essay } from "../src/lib/store";

const attempt = (correct: boolean, response = "A", day = "2026-12-25") => ({ correct, response, day }) as Attempt;

describe("game points", () => {
  it("gives XP for answers and essays, and none for blanks", () => {
    const p = progress([attempt(true), attempt(false), attempt(false, ""), attempt(true, "A", "2026-12-24")], [{ day: "2026-12-25" } as Essay], "2026-12-25");
    expect(p.total).toBe(72);
    expect(p.todayXp).toBe(62);
  });
  it("needs more XP for each new level", () => {
    expect(level(0)).toEqual({ level: 1, into: 0, needed: 100 });
    expect(level(100)).toEqual({ level: 2, into: 0, needed: 200 });
    expect(level(299)).toEqual({ level: 2, into: 199, needed: 200 });
    expect(level(300).level).toBe(3);
  });
  it("sets the mascot's mood from today's practice", () => {
    expect(mood(0, 4, false, 0)).toBe("sleepy");
    expect(mood(0, 4, false, 2)).toBe("ready");
    expect(mood(1, 4, true, 2)).toBe("happy");
    expect(mood(4, 4, true, 2)).toBe("party");
  });
  it("unlocks badges", () => {
    expect(badges([attempt(true)], [], 3).filter((b) => b.earned).map((b) => b.id)).toEqual(["first", "streak3"]);
  });
});
