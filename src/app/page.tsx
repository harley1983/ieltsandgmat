"use client";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { Buddy } from "@/components/Buddy";
import { DoneCheck } from "@/components/DoneCheck";
import { useApp } from "@/components/Shell";
import { TodaySkeleton } from "@/components/TodaySkeleton";
import { Mascot } from "@/components/Mascot";
import { Kao, PixelBar, PixelIcon } from "@/components/Pixel";
import { Button, Card, Heading, Pill, StatCard, StatGroup, Tag, Win } from "@/components/ui";
import { badges, mood, progress, XP } from "@/lib/game";
import { dailyPlan, dayKey, daysUntil, streak, type PlanTask } from "@/lib/plan";
import { bandFromAccuracy, estimateGmat, roundBand, taskBand, writingBand } from "@/lib/scoring";
import { db, type Attempt, type Essay } from "@/lib/store";

const recent = (attempts: Attempt[], section: string, n: number) => attempts.filter((a) => a.section === section).slice(-n);

export default function Today() {
  const { t, settings } = useApp();
  const data = useLiveQuery(async () => ({ attempts: await db.attempts.orderBy("id").toArray(), essays: await db.essays.toArray() }), []);
  if (!data) return <TodaySkeleton />;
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

  const tasks = dailyPlan(settings, now);
  const hasDiagnostic = attempts.some((a) => a.exam === "gmat");
  const days = streak([...attempts, ...essays].map((x) => x.day), now);
  const game = progress(attempts, essays, today);
  const quests = tasks.filter((task) => task.kind !== "review");
  const catMood = mood(quests.filter(done).length, quests.length, game.todayXp > 0, days);

  // Display only: change in accuracy between the last 7 days and the 7 before.
  const accuracy = (from: number, to: number) => {
    const rows = attempts.filter((a) => a.at > now.getTime() - from * 864e5 && a.at <= now.getTime() - to * 864e5);
    return rows.length ? (rows.filter((a) => a.correct).length / rows.length) * 100 : null;
  };
  const thisWeek = accuracy(7, 0), lastWeek = accuracy(14, 7);
  const trend = thisWeek === null || lastWeek === null ? null : Math.round(thisWeek - lastWeek);

  const left = (date: string) => Math.max(0, daysUntil(date, now));
  const exam = (task: PlanTask) => (task.kind === "review" ? "REVIEW" : ["writing1", "writing2", "reading", "listening"].includes(task.kind) ? "IELTS" : "GMAT");

  return (
    <div className="space-y-9">
      <section className="space-y-7">
        <div className="flex flex-wrap items-center gap-3"><Heading as="h1" className="text-4xl">{t("plan")}</Heading><Kao>(ﾉ◕ヮ◕)ﾉ</Kao></div>

        <Buddy mood={catMood} message={t(catMood)} />

        <Win file="level.exe" className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="nb-display text-3xl">{t("level")} {game.level}</span>
            <Pill tone="yellow"><PixelIcon name="bolt" className="size-4" />{game.todayXp} {t("xpToday")}</Pill>
          </div>
          <PixelBar role="progressbar" aria-label={`${t("level")} ${game.level}`} aria-valuenow={game.into} aria-valuemin={0} aria-valuemax={game.needed} value={game.into} max={game.needed} />
          <p className="nb-label">{game.into} / {game.needed} XP</p>
        </Win>

        <StatGroup>
          {(["ielts", "gmat"] as const).map((e) => (
            <StatCard key={e} label={`${e.toUpperCase()} · ${daysUntil(settings.examDates[e], now) < 0 ? t("passed") : t("daysLeft")}`} value={left(settings.examDates[e])} />
          ))}
          <StatCard label={t("streakDays")} value={days} tone="yellow"><PixelIcon name={days >= 3 ? "flame" : "heart"} className="size-7" /></StatCard>
          <StatCard label={t("score")} value={overall.toFixed(1)}>
            {trend !== null && <Pill tone={trend >= 0 ? "mint" : "pink"}>{trend >= 0 ? "+" : ""}{trend}% <span className="sr-only">{t("accuracy7")}</span></Pill>}
          </StatCard>
        </StatGroup>

        {!hasDiagnostic && (
          <Win file="diagnostic.exe" className="space-y-3">
            <h2 className="nb-display text-2xl">{t("diagnostic")}</h2>
            <p>{t("diagnosticText")}</p>
            <div className="flex flex-wrap gap-3">
              <Button href="/session?exam=gmat&mode=diagnostic">{t("start")}</Button>
              <Button href="/learn" tone="paper">{t("learn")}</Button>
            </div>
          </Win>
        )}

        <Win file="todo.txt" className="space-y-4">
          <div className="flex flex-wrap items-center gap-3"><Heading>{t("quest")}</Heading><Kao>(｡•ᴗ•｡)</Kao></div>
          <ul className="space-y-4 pr-1.5">
            {tasks.map((task) => (
              <li key={task.kind}>
                <Link href={task.href} className="nb-card nb-press flex min-h-20 items-center gap-3 p-3">
                  <DoneCheck done={done(task)} id={`${today}:${task.kind}`} />
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                    <Tag kind={exam(task)} />
                    <span className="font-semibold">{t(task.kind)}</span>
                  </span>
                  {task.kind !== "review" && !done(task) && <span className="nb-label hidden sm:inline">+{task.kind.startsWith("writing") ? XP.essay : XP.correct} XP</span>}
                  <Pill tone={done(task) ? "yellow" : "paper"}>{done(task) ? t("done") : `${task.minutes} ${t("min")}`}</Pill>
                </Link>
              </li>
            ))}
          </ul>
          {quests.every(done) && <p className="font-medium">{t("party")} <Kao>(ﾉ◕ヮ◕)ﾉ</Kao></p>}
        </Win>
      </section>

      <Win file="badges.zip" className="space-y-4">
        <Heading>{t("badges")}</Heading>
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-5">
          {badges(attempts, essays, days).map((b) => (
            <li key={b.id} className={`flex flex-col items-center gap-2 text-center text-xs font-medium ${b.earned ? "" : "text-muted"}`}>
              <span aria-hidden className={`grid size-14 place-items-center border-[3px] border-edge ${b.earned ? "bg-yellow text-on-tint shadow-small" : "bg-lavender"}`}><PixelIcon name={b.earned ? b.icon : "lock"} className="size-7" /></span>
              {t(`badge_${b.id}`)}
              <span className="sr-only">{b.earned ? "✓" : t("locked")}</span>
            </li>
          ))}
        </ul>
      </Win>

      <Win file="score.log" className="space-y-3">
        <Heading>{t("estimates")}</Heading>
        <p className="nb-label">{t("estimate")}</p>
        <p className="flex flex-wrap items-center gap-2"><strong className="nb-number text-4xl">IELTS {overall.toFixed(1)}</strong><Pill tone="yellow">{t("target")} {settings.targets.ielts.toFixed(1)}</Pill></p>
        <ul className="space-y-2">
          {sections.map(({ s, band, measured }) => (
            <li key={s} className="grid grid-cols-[6rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm">
              <span>{t(s)}{!measured && <span className="text-muted"> *</span>}</span>
              <PixelBar role="img" aria-label={`${t(s)} ${band}`} value={band} max={9} blocks={18} />
              <span className="text-right font-mono font-bold tabular-nums">{band.toFixed(1)}</span>
            </li>
          ))}
        </ul>
        <p className="nb-label">* {t("lastResult")}</p>
        <div className="flex flex-wrap items-center gap-2 border-t-2 border-dashed border-edge pt-3">
          {gmat ? (
            <><strong className="nb-number text-4xl">GMAT {gmat.mid}</strong><Pill tone="yellow">{t("target")} {settings.targets.gmat}</Pill><span className="nb-label">{t("range")} {gmat.low}–{gmat.high}</span></>
          ) : <p className="flex items-center gap-3"><Mascot mood="empty" className="w-16 shrink-0" /><span>{t("noGmat")}</span></p>}
        </div>
      </Win>

      <Card className="space-y-3">
        <Heading>{t("weak")}</Heading>
        {weak.length === 0 ? <p>{t("noWeak")} <Kao>(づ ᴗ _ᴗ)づ</Kao></p> : (
          <ul className="space-y-2">{weak.map(([topic, r]) => <li key={topic} className="flex items-center justify-between gap-3"><span>{t(r.section)} · {topic}</span><Pill tone="pink">{r.right}/{r.total} {t("correctOf")}</Pill></li>)}</ul>
        )}
      </Card>
      <Button href="/resources" tone="paper"><PixelIcon name="star" />{t("resources")}</Button>
    </div>
  );
}
