import { describe, expect, it } from "vitest";
import { SAMPLE_BANK } from "../src/lib/content";
import { importBank, parseCsv } from "../src/lib/importer";
import { dailyPlan, DEFAULT_SETTINGS, streak } from "../src/lib/plan";
import * as s from "../src/lib/scoring";

const q = (id: string) => SAMPLE_BANK.questions.find((x) => x.id === id)!;

describe("sample bank", () => {
  it("has 30 valid items per exam with unique ids and existing passages", () => {
    for (const exam of ["gmat", "ielts"]) expect(SAMPLE_BANK.questions.filter((x) => x.exam === exam)).toHaveLength(30);
    expect(new Set(SAMPLE_BANK.questions.map((x) => x.id)).size).toBe(60);
    for (const x of SAMPLE_BANK.questions) if (x.passageId) expect(SAMPLE_BANK.passages[x.passageId]).toBeDefined();
  });
  it("has every gap-fill answer in its passage", () => {
    for (const x of SAMPLE_BANK.questions.filter((x) => x.type === "text" && x.section === "reading"))
      expect(SAMPLE_BANK.passages[x.passageId!].text).toContain(x.answer);
  });
});

describe("grading", () => {
  it("accepts alternative spellings and ignores case and end punctuation", () => {
    expect(s.isCorrect(q("i-l-03"), " Eight. ")).toBe(true);
    expect(s.isCorrect(q("i-l-03"), "six")).toBe(false);
  });
  it("needs every part of a multipart answer", () => {
    expect(s.isCorrect(q("g-d-09"), "E|B")).toBe(true);
    expect(s.isCorrect(q("g-d-09"), "E|C")).toBe(false);
    expect(s.isAnswered(q("g-d-09"), "E|")).toBe(false);
  });
});

describe("adaptive practice", () => {
  it("raises skill after a correct answer and lowers it after a wrong one, within 1 to 5", () => {
    expect(s.updateSkill(3, 3, true)).toBeGreaterThan(3);
    expect(s.updateSkill(3, 3, false)).toBeLessThan(3);
    expect(s.updateSkill(5, 5, true)).toBe(5);
    expect(s.updateSkill(1, 1, false)).toBe(1);
  });
  it("prefers unseen questions, then the closest difficulty", () => {
    const pool = [q("g-q-01"), q("g-q-07"), q("g-q-10")];
    expect(s.pickNext(pool, 4.8, new Map())!.id).toBe("g-q-10");
    expect(s.pickNext(pool, 4.8, new Map([["g-q-10", 1]]))!.id).toBe("g-q-07");
  });
});

describe("score estimates", () => {
  it("rounds IELTS bands the official way", () => {
    expect(s.roundBand(6.25)).toBe(6.5);
    expect(s.roundBand(6.75)).toBe(7);
    expect(s.roundBand(6.625)).toBe(6.5);
  });
  it("needs ten answers before it estimates a band", () => {
    expect(s.bandFromAccuracy("reading", 9, 9)).toBeNull();
    expect(s.bandFromAccuracy("reading", 30, 40)).toBe(7);
    expect(s.bandFromAccuracy("listening", 30, 40)).toBe(7);
    expect(s.bandFromAccuracy("listening", 32, 40)).toBe(7.5);
  });
  it("gives GMAT estimates on the 205 to 805 scale, ending in 5", () => {
    const all = (correct: number) => [1, 2, 3].map(() => ({ correct, total: 10, avgDifficulty: correct ? 5 : 1 }));
    expect(s.estimateGmat(all(10))!.mid).toBe(805);
    expect(s.estimateGmat(all(0))!.mid).toBe(205);
    expect(s.estimateGmat([{ correct: 5, total: 10, avgDifficulty: 3 }])).toBeNull();
    expect(s.estimateGmat(all(6))!.mid % 10).toBe(5);
  });
  it("weights Writing Task 2 double", () => {
    expect(s.writingBand(5, 6.5)).toBe(6);
    expect(s.writingBand(null, 6)).toBe(6);
    expect(s.taskBand({ task: 6, coherence: 6, lexis: 6, grammar: 5 })).toBe(5.5);
  });
  it("reads a feedback result and rejects anything else", () => {
    const f = { id: "e1", bands: { task: 6, coherence: 6, lexis: 7, grammar: 6 }, errors: [], summary: "ok", rewrite: "x" };
    expect(s.parseFeedback(`note\n${s.FEEDBACK_RESULT}\n${JSON.stringify(f)}`)).toEqual(f);
    expect(s.parseFeedback(JSON.stringify(f))).toBeNull();
    expect(s.parseFeedback(`${s.FEEDBACK_RESULT}\n{"id":1}`)).toBeNull();
  });
});

describe("plan and streak", () => {
  it("uses 120 minutes on a weekday and 180 on a weekend", () => {
    const sum = (d: Date) => dailyPlan(DEFAULT_SETTINGS, d).reduce((a, t) => a + t.minutes, 0);
    expect(Math.abs(sum(new Date(2026, 11, 23)) - 120)).toBeLessThanOrEqual(10);
    expect(Math.abs(sum(new Date(2026, 11, 26)) - 180)).toBeLessThanOrEqual(10);
  });
  it("gives all the time to the GMAT after the IELTS date", () => {
    const kinds = dailyPlan(DEFAULT_SETTINGS, new Date(2027, 1, 10)).map((t) => t.kind);
    expect(kinds.some((k) => k === "reading" || k.startsWith("writing"))).toBe(false);
  });
  it("keeps a streak alive until the end of today", () => {
    const today = new Date(2026, 11, 22);
    expect(streak(["2026-12-20", "2026-12-21"], today)).toBe(2);
    expect(streak(["2026-12-20"], today)).toBe(0);
  });
});

describe("importer", () => {
  it("parses quoted CSV fields", () => {
    expect(parseCsv('a,b\r\n"x, ""y""\nz",2\r\n')).toEqual([["a", "b"], ['x, "y"\nz', "2"]]);
  });
  it("imports valid rows and reports rows without a license", () => {
    const head = "id,exam,section,topic,type,difficulty,passage,prompt,optionA,optionB,answer,explanation,source,license";
    const good = "x1,gmat,quant,Percents,single,2,,What is 10% of 50?,5,10,A,Divide by 10.,My notes,Own work";
    const bad = "x2,gmat,quant,Percents,single,2,,What is 20% of 50?,5,10,B,Double it.,My notes,";
    const { bank, errors } = importBank([head, good, bad].join("\n"), "q.csv");
    expect(bank.questions.map((x) => x.id)).toEqual(["x1"]);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("license");
  });
  it("reports a broken file instead of throwing", () => {
    expect(importBank("{", "q.json").errors).toHaveLength(1);
    expect(importBank("", "q.csv").errors).toHaveLength(1);
  });
});
