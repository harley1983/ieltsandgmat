import { passageSchema, questionSchema, type Bank } from "./schema";

/** RFC 4180 style parser: quoted fields may contain commas, quotes and line breaks. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  const src = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

/** CSV columns: id, exam, section, topic, type, difficulty, passage, prompt, optionA..optionH, answer, explanation, source, license */
function fromCsv(text: string): { passages: Record<string, unknown>; questions: unknown[] } {
  const [header, ...rows] = parseCsv(text);
  if (!header) return { passages: {}, questions: [] };
  const passages: Record<string, unknown> = {};
  const questions = rows.map((cells) => {
    const r = Object.fromEntries(header.map((h, i) => [h.trim(), (cells[i] ?? "").trim()]));
    const options = "ABCDEFGH".split("").map((l) => r[`option${l}`]).filter(Boolean);
    const passageId = r.passage ? `${r.id}-passage` : undefined;
    if (passageId) passages[passageId] = { title: r.topic, text: r.passage };
    return {
      id: r.id, exam: r.exam, section: r.section, topic: r.topic, type: r.type || "single",
      difficulty: Number(r.difficulty), passageId, prompt: r.prompt,
      options: options.length ? options : undefined, answer: r.answer,
      task: r.task ? Number(r.task) : undefined,
      explanation: r.explanation, source: r.source, license: r.license,
    };
  });
  return { passages, questions };
}

export type ImportResult = { bank: Bank; errors: string[] };

/** Validates a JSON or CSV question file. Invalid rows are reported and left out. */
export function importBank(text: string, fileName: string): ImportResult {
  const bank: Bank = { passages: {}, questions: [] };
  const errors: string[] = [];
  let raw: { passages?: Record<string, unknown>; questions?: unknown[] };
  try {
    if (fileName.toLowerCase().endsWith(".csv")) raw = fromCsv(text);
    else {
      const json = JSON.parse(text);
      raw = Array.isArray(json) ? { questions: json } : json;
    }
  } catch (e) {
    return { bank, errors: [`The file could not be read: ${(e as Error).message}`] };
  }
  for (const [id, p] of Object.entries(raw?.passages ?? {})) {
    const parsed = passageSchema.safeParse(p);
    if (parsed.success) bank.passages[id] = parsed.data;
    else errors.push(`Passage ${id}: ${parsed.error.issues[0].message}`);
  }
  const seen = new Set<string>();
  (Array.isArray(raw?.questions) ? raw.questions : []).forEach((q, i) => {
    const parsed = questionSchema.safeParse(q);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      errors.push(`Question ${i + 1}: ${issue.path.join(".")} ${issue.message}`.replace("  ", " "));
    } else if (seen.has(parsed.data.id)) errors.push(`Question ${i + 1}: duplicate id ${parsed.data.id}`);
    else if (parsed.data.passageId && !bank.passages[parsed.data.passageId])
      errors.push(`Question ${i + 1}: passage ${parsed.data.passageId} is missing`);
    else { seen.add(parsed.data.id); bank.questions.push(parsed.data); }
  });
  if (!bank.questions.length && !errors.length) errors.push("No questions found in the file.");
  return { bank, errors };
}
