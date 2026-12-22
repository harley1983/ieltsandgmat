import { z } from "zod";

export const SECTIONS = {
  gmat: ["quant", "verbal", "data"],
  ielts: ["listening", "reading", "writing", "speaking"],
} as const;

const figure = z.object({
  kind: z.enum(["table", "bar"]),
  columns: z.array(z.string()).min(2),
  rows: z.array(z.array(z.union([z.string(), z.number()]))).min(1),
});

export const passageSchema = z.object({
  title: z.string(),
  text: z.string().optional(),
  audio: z.string().optional(), // listening script, read aloud by the device
  audioUrl: z.url().optional(),
  figure: figure.optional(),
});

const part = z.object({ label: z.string(), options: z.array(z.string()).min(2), answer: z.string().regex(/^[A-H]$/) });

export const questionSchema = z
  .object({
    id: z.string().min(1),
    exam: z.enum(["gmat", "ielts"]),
    section: z.enum(["quant", "verbal", "data", "listening", "reading", "writing", "speaking"]),
    topic: z.string().min(1),
    type: z.enum(["single", "multipart", "text", "essay"]),
    difficulty: z.number().int().min(1).max(5),
    passageId: z.string().optional(),
    prompt: z.string().min(1),
    options: z.array(z.string()).max(8).optional(),
    parts: z.array(part).optional(),
    answer: z.string().optional(),
    accept: z.array(z.string()).optional(),
    task: z.union([z.literal(1), z.literal(2)]).optional(),
    explanation: z.string().min(1),
    source: z.string().min(1, "source is required"),
    license: z.string().min(1, "license is required"),
  })
  .superRefine((q, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    if (!(SECTIONS[q.exam] as readonly string[]).includes(q.section)) fail(`section "${q.section}" is not part of ${q.exam}`);
    const inRange = (letter: string, n: number) => letter.length === 1 && letter.charCodeAt(0) - 65 >= 0 && letter.charCodeAt(0) - 65 < n;
    if (q.type === "single" && !(q.options && q.options.length >= 2 && inRange(q.answer ?? "", q.options.length)))
      fail("a single-choice question needs options and an answer letter that matches one of them");
    if (q.type === "multipart" && !(q.parts?.length && q.parts.every((p) => inRange(p.answer, p.options.length))))
      fail("a multipart question needs parts, each with a matching answer letter");
    if (q.type === "text" && !q.answer?.trim()) fail("a text question needs an answer");
    if (q.type === "essay" && !q.task) fail("an essay needs task 1 or 2");
  });

export type Question = z.infer<typeof questionSchema>;
export type Passage = z.infer<typeof passageSchema>;
export type Exam = Question["exam"];
export type Section = Question["section"];
export type Bank = { passages: Record<string, Passage>; questions: Question[] };
