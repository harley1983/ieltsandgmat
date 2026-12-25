"use client";
import type { Question } from "@/lib/schema";
import { useApp } from "./Shell";

export function AnswerInput({ q, value, onChange }: { q: Question; value: string; onChange: (v: string) => void }) {
  const { t } = useApp();
  if (q.type === "text")
    return <input className="field" aria-label={t("typeAnswer")} placeholder={t("typeAnswer")} autoComplete="off" autoCapitalize="off" spellCheck={false} value={value} onChange={(e) => onChange(e.target.value)} />;
  if (q.type === "multipart") {
    const given = value.split("|");
    return (
      <div className="space-y-4">
        {q.parts!.map((p, i) => (
          <fieldset key={i}>
            <legend className="mb-1">{p.label}</legend>
            <div className="flex flex-wrap gap-2">
              {p.options.map((o, j) => {
                const letter = String.fromCharCode(65 + j);
                return (
                  <label key={o} className="choice">
                    <input type="radio" className="sr-only" name={`${q.id}-${i}`} checked={given[i] === letter}
                      onChange={() => { const next = q.parts!.map((_, k) => given[k] ?? ""); next[i] = letter; onChange(next.join("|")); }} />
                    {o}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
    );
  }
  return (
    <fieldset className="space-y-2">
      <legend className="sr-only">{t("question")}</legend>
      {q.options!.map((o, i) => {
        const letter = String.fromCharCode(65 + i);
        return (
          <label key={letter} className="choice flex gap-3">
            <input type="radio" className="sr-only" name={q.id} checked={value === letter} onChange={() => onChange(letter)} />
            <span className="font-semibold">{letter}</span><span>{o}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function describeAnswer(q: Question, response: string, blank: string): string {
  if (!response.replace(/\|/g, "")) return blank;
  const option = (options: string[], letter: string) => (letter ? `${letter}. ${options[letter.charCodeAt(0) - 65]}` : blank);
  if (q.type === "single") return option(q.options!, response);
  if (q.type === "multipart") {
    const given = response.split("|");
    return q.parts!.map((p, i) => `${p.label}: ${given[i] ? p.options[given[i].charCodeAt(0) - 65] : blank}`).join("\n");
  }
  return response;
}

export const correctResponse = (q: Question) => (q.type === "multipart" ? q.parts!.map((p) => p.answer).join("|") : q.answer!);
