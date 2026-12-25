import gmat from "../../content/gmat.json";
import ielts from "../../content/ielts.json";
import { questionSchema, type Bank, type Passage } from "./schema";

const ORIGINAL = { source: "Original question written for this app", license: "Private use" };

export const SAMPLE_BANK: Bank = {
  passages: { ...gmat.passages, ...ielts.passages } as Record<string, Passage>,
  questions: [...gmat.questions, ...ielts.questions].map((q) => questionSchema.parse({ ...ORIGINAL, ...q })),
};
