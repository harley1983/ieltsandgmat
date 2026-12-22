"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { useApp } from "@/components/Shell";
import { dailyPlan, dayKey, daysUntil, streak, type PlanTask } from "@/lib/plan";
import { bandFromAccuracy, estimateGmat, roundBand, taskBand, writingBand } from "@/lib/scoring";
import { db, type Attempt, type Essay } from "@/lib/store";

const recent = (attempts: Attempt[], section: string, n: number) => attempts.filter((a) => a.section === section).slice(-n);

export default function Today() {
  const { t, settings } = useApp();
  const data = useLiveQuery(async () => ({ attempts: await db.attempts.orderBy("id").toArray(), essays: await db.essays.toArray() }), []);
  if (!data) return null;
  const { attempts, essays } = data;
  const now = new Date();
  const today = dayKey(now);

  const done = (task: PlanTask) => {
    if (task.kind === "writing1" || task.kind === "writing2")
      return essays.some((e: Essay) => e.day === today && e.task === (task.kind === "writing1" ? 1 : 2));
    if (task.kind === "review") return false;
    return attempts.some((a) => a.day === today && a.section === task.kind);
  };

  const gmat = estimateGmat((["quant", "verbal", "data"] as const).map((s) => {
    const rows = recent(attempts, s, 20);
    return { correct: rows.filter((a) => a.correct).length, total: rows.length, avgDifficulty: rows.reduce((x, a) => x + a.difficulty, 0) / (rows.length || 1) };
  }));

  const latestEssayBand = (task: 1 | 2) => {
    const e = essays.filter((e) => e.task === task && e.feedback).sort((a, b) => b.at - a.at)[0];
    return e ? taskBand(e.feedback!.bands) : null;
  };
  const objective = (s: "listening" | "reading") => {
    const rows = recent(attempts, s, 40);
    return bandFromAccuracy(s, rows.filter((a) => a.correct).length, rows.length);
  };
  const measured = { listening: objective("listening"), reading: objective("reading"), writing: writingBand(latestEssayBand(1), latestEssayBand(2)), speaking: null };
  const sections = (["listening", "reading", "writing", "speaking"] as const).map((s) => ({ s, band: measured[s] ?? settings.last[s], measured: measured[s] != null }));
  const overall = roundBand(sections.reduce((a, x) => a + x.band, 0) / 4);

  const topics = new Map<string, { section: Attempt["section"]; right: number; total: number }>();
  for (const a of attempts) {
    const row = topics.get(a.topic) ?? { section: a.section, right: 0, total: 0 };
    row.total++; row.right += Number(a.correct);
    topics.set(a.topic, row);
  }
  const weak = [...topics].filter(([, r]) => r.total >= 2 && r.right / r.total < 0.7).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total).slice(0, 4);

  const countdown = (name: string, date: string) => {
    const d = daysUntil(date, now);
    return d < 0 ? `${name}: ${t("passed")}` : `${d} ${t("daysTo")} ${name}`;
  };
  const tasks = dailyPlan(settings, now);
  const hasDiagnostic = attempts.some((a) => a.exam === "gmat");

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold">{t("plan")}</h1>
        <p className="mt-1 text-muted">{countdown("IELTS", settings.examDates.ielts)} · {countdown("GMAT", settings.examDates.gmat)} · {t("streak")}: {streak([...attempts, ...essays].map((x) => x.day), now)}</p>
        {!hasDiagnostic && (
          <div className="mt-4 rounded-xl bg-accent-soft p-4">
            <h2 className="font-semibold">{t("diagnostic")}</h2>
            <p className="mb-3">{t("diagnosticText")}</p>
            <div className="flex flex-wrap gap-3">
              <Link className="btn" href="/session?exam=gmat&mode=diagnostic">{t("start")}</Link>
              <Link className="btn-secondary" href="/learn">{t("learn")}</Link>
            </div>
          </div>
        )}
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {tasks.map((task) => (
            <li key={task.kind}>
              <Link href={task.href} className="flex min-h-14 items-center justify-between gap-3 py-2 hover:bg-surface">
                <span className="font-medium">{task.kind === "review" ? t("review") : `${["writing1", "writing2", "reading", "listening"].includes(task.kind) ? "IELTS" : "GMAT"} · ${t(task.kind)}`}</span>
                <span className={done(task) ? "font-semibold text-good" : "text-muted"}>{done(task) ? `✓ ${t("done")}` : `${task.minutes} ${t("min")}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("estimates")}</h2>
        <p className="text-sm text-muted">{t("estimate")}</p>
        <p><strong>IELTS {overall.toFixed(1)}</strong> · {t("target")} {settings.targets.ielts.toFixed(1)}</p>
        <ul className="space-y-2">
          {sections.map(({ s, band, measured }) => (
            <li key={s} className="grid grid-cols-[6rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm">
              <span>{t(s)}{!measured && <span className="text-muted"> *</span>}</span>
              <span className="h-2 rounded-full bg-line" role="img" aria-label={`${t(s)} ${band}`}><span className="block h-2 rounded-full bg-accent" style={{ width: `${(band / 9) * 100}%` }} /></span>
              <span className="text-right tabular-nums">{band.toFixed(1)}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">* {t("lastResult")}</p>
        <p>{gmat
          ? <><strong>GMAT {gmat.mid}</strong> · {t("range")} {gmat.low}–{gmat.high} · {t("target")} {settings.targets.gmat}</>
          : t("noGmat")}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">{t("weak")}</h2>
        {weak.length === 0 ? <p className="text-muted">{t("noWeak")}</p> : (
          <ul>{weak.map(([topic, r]) => <li key={topic} className="flex justify-between gap-3 py-1"><span>{t(r.section)} · {topic}</span><span className="tabular-nums text-muted">{r.right}/{r.total} {t("correctOf")}</span></li>)}</ul>
        )}
      </section>
      <Link className="inline-block py-2 text-accent underline" href="/resources">{t("resources")}</Link>
    </div>
  );
}
