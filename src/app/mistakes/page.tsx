"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { correctResponse, describeAnswer } from "@/components/Answer";
import { Material } from "@/components/Material";
import { useApp } from "@/components/Shell";
import { db, loadBank } from "@/lib/store";

export default function Mistakes() {
  const { t } = useApp();
  const data = useLiveQuery(async () => ({
    attempts: await db.attempts.orderBy("id").toArray(), essays: await db.essays.toArray(), bank: await loadBank(),
  }), []);
  if (!data) return null;
  const latest = new Map(data.attempts.map((a) => [a.questionId, a]));
  const wrong = data.bank.questions.filter((q) => latest.get(q.id)?.correct === false);
  const writing = data.essays.filter((e) => e.feedback?.errors.length).sort((a, b) => b.at - a.at);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t("mistakes")}</h1>
      {!wrong.length && !writing.length && <p className="text-muted">{t("noMistakes")}</p>}
      {wrong.length > 0 && <Link className="btn" href="/session?mode=review">{t("retry")}</Link>}
      <ul className="divide-y divide-line">
        {wrong.map((q) => (
          <li key={q.id}>
            <details>
              <summary className="cursor-pointer py-3">{t(q.section)} · {q.topic} · {data.attempts.filter((a) => a.questionId === q.id && !a.correct).length} {t("missed")}<span className="block truncate text-muted">{q.prompt}</span></summary>
              <div className="space-y-2 pb-4">
                {q.passageId && <Material passage={data.bank.passages[q.passageId]} showScript />}
                <p className="whitespace-pre-line">{q.prompt}</p>
                <p className="whitespace-pre-line"><span className="text-muted">{t("yourAnswer")}: </span>{describeAnswer(q, latest.get(q.id)!.response, t("blank"))}</p>
                <p className="whitespace-pre-line"><span className="text-muted">{t("rightAnswer")}: </span>{describeAnswer(q, correctResponse(q), t("blank"))}</p>
                <p className="rounded-lg bg-surface p-3">{q.explanation}</p>
              </div>
            </details>
          </li>
        ))}
      </ul>
      {writing.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold">{t("writing")}: {t("errors")}</h2>
          <ul className="space-y-3">
            {writing.flatMap((e) => e.feedback!.errors.map((x, i) => (
              <li key={`${e.id}-${i}`} className="border-t border-line pt-3"><p><s className="text-bad">{x.quote}</s> → <strong>{x.fix}</strong></p><p className="text-muted">{x.why}</p></li>
            )))}
          </ul>
        </section>
      )}
    </div>
  );
}
