"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnswerInput, correctResponse, describeAnswer } from "@/components/Answer";
import { Material } from "@/components/Material";
import { useApp } from "@/components/Shell";
import { Kao, PixelBar, PixelIcon } from "@/components/Pixel";
import { TodaySkeleton } from "@/components/TodaySkeleton";
import { Note, Win } from "@/components/ui";
import type { Bank, Question, Section } from "@/lib/schema";
import { isAnswered, isCorrect, pickNext, updateSkill } from "@/lib/scoring";
import { db, loadBank, skillFrom, submitSession, type ActiveSession } from "@/lib/store";

export type SessionParams = { exam: "gmat" | "ielts"; section: Section; mode: "drill" | "diagnostic" | "review" };

// Real exam pace in seconds per question; a drill is sized to about ten minutes.
const PACE: Partial<Record<Section, number>> = { quant: 129, verbal: 117, data: 135, reading: 90, listening: 75 };
const DRILL_SIZE: Partial<Record<Section, number>> = { quant: 5, verbal: 5, data: 5, reading: 7, listening: 8 };

async function createSession(key: string, p: SessionParams, bank: Bank): Promise<ActiveSession | null> {
  const attempts = await db.attempts.toArray();
  const seen = new Map<string, number>();
  for (const a of attempts) seen.set(a.questionId, (seen.get(a.questionId) ?? 0) + 1);
  const base = { key, index: 0, responses: {}, flags: [], seconds: {}, submitted: false };
  if (p.mode === "diagnostic") {
    const ids = (["quant", "verbal", "data"] as const).flatMap((section) => {
      const pool = bank.questions.filter((q) => q.exam === "gmat" && q.section === section).sort((a, b) => a.difficulty - b.difficulty);
      return [0, 1, 2, 3, 4].map((i) => pool[Math.floor(((i + 0.5) * pool.length) / 5)].id);
    });
    return { ...base, ids, size: ids.length, skill: 2.5, secondsLeft: 33 * 60 };
  }
  if (p.mode === "review") {
    const latest = new Map(attempts.sort((a, b) => a.at - b.at).map((a) => [a.questionId, a]));
    const ids = bank.questions.filter((q) => latest.get(q.id)?.correct === false).map((q) => q.id).slice(0, 10);
    return ids.length ? { ...base, ids, size: ids.length, skill: 2.5, secondsLeft: null } : null;
  }
  const pool = bank.questions.filter((q) => q.exam === p.exam && q.section === p.section && q.type !== "essay");
  const skill = skillFrom(attempts, p.exam, p.section);
  const first = pickNext(pool, skill, seen);
  if (!first) return null;
  const size = Math.min(DRILL_SIZE[p.section] ?? 5, pool.length);
  return { ...base, ids: [first.id], size, skill, secondsLeft: size * (PACE[p.section] ?? 90) };
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Runner({ params }: { params: SessionParams }) {
  const { t } = useApp();
  const key = params.mode === "drill" ? `drill-${params.exam}-${params.section}` : params.mode;
  const [bank, setBank] = useState<Bank>();
  const [session, setSession] = useState<ActiveSession | null>();
  const [reviewing, setReviewing] = useState(false);
  const [resumed, setResumed] = useState(false);
  const ref = useRef<ActiveSession | null>(null);

  const save = useCallback((next: ActiveSession) => {
    ref.current = next;
    setSession(next);
    void db.sessions.put(next); // autosave
  }, []);

  const start = useCallback(async (b: Bank, fresh: boolean) => {
    const stored = fresh ? undefined : await db.sessions.get(key);
    const usable = stored && !stored.submitted && stored.ids.every((id) => b.questions.some((q) => q.id === id));
    const next = usable ? stored : await createSession(key, params, b);
    setResumed(!!usable && Object.keys(stored.responses).length > 0);
    setReviewing(false);
    if (next) save(next);
    else setSession(null);
  }, [key, params, save]);

  useEffect(() => {
    let live = true;
    void loadBank().then((b) => { if (live) { setBank(b); void start(b, false); } });
    return () => { live = false; };
  }, [start]);

  const running = !!session && !session.submitted;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const s = ref.current!;
      if (document.hidden || s.secondsLeft === 0) return;
      const id = s.ids[s.index];
      save({ ...s, secondsLeft: s.secondsLeft === null ? null : s.secondsLeft - 1, seconds: { ...s.seconds, [id]: (s.seconds[id] ?? 0) + 1 } });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, save]);

  if (!bank || session === undefined) return <TodaySkeleton />;
  if (session === null)
    return <div className="space-y-6"><Note pose="empty">{t("noMistakes")} <Kao>(｡•ᴗ•｡)</Kao></Note><Link className="btn" href="/">{t("home")}</Link></div>;

  const byId = new Map(bank.questions.map((q) => [q.id, q]));
  const questions = session.ids.map((id) => byId.get(id)!);

  if (session.submitted)
    return <Results bank={bank} questions={questions} session={session} onAgain={() => void start(bank, true)} />;

  const q = questions[session.index];
  const passage = q.passageId ? bank.passages[q.passageId] : undefined;
  const response = session.responses[q.id] ?? "";
  const last = session.index === session.size - 1;
  const timeUp = session.secondsLeft === 0;

  const go = (index: number) => {
    let next = { ...session, index };
    if (index >= session.ids.length) {
      const pool = bank.questions.filter((x) => x.exam === params.exam && x.section === params.section && x.type !== "essay" && !session.ids.includes(x.id));
      const skill = isAnswered(q, response) ? updateSkill(session.skill, q.difficulty, isCorrect(q, response)) : session.skill;
      const chosen = pickNext(pool, skill, new Map());
      if (!chosen) return;
      next = { ...next, skill, ids: [...session.ids, chosen.id] };
    }
    save(next);
    window.scrollTo(0, 0);
  };

  const submit = async () => {
    // unreached questions of an adaptive set are not counted
    await submitSession(session, questions);
    setSession({ ...session, submitted: true });
    window.scrollTo(0, 0);
  };

  const unanswered = session.size - questions.filter((x) => isAnswered(x, session.responses[x.id])).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="nb-display text-2xl">{t(q.section)} · {t("question")} {session.index + 1} {t("of")} {session.size}</p>
        {session.secondsLeft !== null && (
          <p className={`tabular-nums ${session.secondsLeft < 60 ? "font-semibold text-bad" : "text-muted"}`} role="timer">
            {t("timeLeft")} {clock(session.secondsLeft)}
          </p>
        )}
      </div>
      <PixelBar role="progressbar" aria-label={t("question")} aria-valuenow={session.index + 1} aria-valuemin={1} aria-valuemax={session.size} value={session.index + 1} max={session.size} blocks={session.size} />
      {resumed && (
        <p className="flex flex-wrap items-center gap-3 text-sm text-muted">{t("resume")}
          <button className="btn-quiet" onClick={() => void start(bank, true)}>{t("discard")}</button></p>
      )}
      {timeUp && <p role="alert" className="font-semibold text-bad">{t("timeUp")}</p>}

      {reviewing || timeUp ? (
        <div className="space-y-4">
          <ul className="grid grid-cols-5 gap-2">
            {questions.map((x, i) => (
              <li key={x.id}>
                <button className="choice w-full justify-center text-center" disabled={timeUp} onClick={() => { setReviewing(false); go(i); }}>
                  <span className="flex items-center justify-center gap-1">{i + 1}{session.flags.includes(x.id) && <PixelIcon name="flag" className="size-3" />}</span>
                  <span className="flex h-4 items-center justify-center text-xs">{isAnswered(x, session.responses[x.id]) ? <PixelIcon name="check" className="size-3" /> : "–"}</span>
                  <span className="sr-only">{session.flags.includes(x.id) ? t("flagged") : ""}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="text-muted">{unanswered} {t("unanswered")}</p>
          <div className="flex gap-3">
            {!timeUp && <button className="btn-secondary" onClick={() => setReviewing(false)}>{t("keepWorking")}</button>}
            <button className="btn" onClick={() => void submit()}>{t("submit")}</button>
          </div>
        </div>
      ) : (
        <>
          {passage && <Win file="passage.txt"><Material key={q.passageId} passage={passage} /></Win>}
          <p className="max-w-[68ch] whitespace-pre-line font-medium">{q.prompt}</p>
          <AnswerInput q={q} value={response} onChange={(v) => save({ ...ref.current!, responses: { ...ref.current!.responses, [q.id]: v } })} />
          <div className="flex flex-wrap justify-between gap-3">
            <button className="btn-secondary" disabled={session.index === 0} onClick={() => go(session.index - 1)}>{t("prev")}</button>
            <button className="btn-quiet" aria-pressed={session.flags.includes(q.id)}
              onClick={() => save({ ...session, flags: session.flags.includes(q.id) ? session.flags.filter((f) => f !== q.id) : [...session.flags, q.id] })}>
              <PixelIcon name="flag" className="size-4" />{session.flags.includes(q.id) ? t("flagged") : t("flag")}
            </button>
            {last
              ? <button className="btn" onClick={() => setReviewing(true)}>{t("reviewAnswers")}</button>
              : <button className="btn" onClick={() => go(session.index + 1)}>{t("next")}</button>}
          </div>
        </>
      )}
    </div>
  );
}

function Results({ bank, questions, session, onAgain }: { bank: Bank; questions: Question[]; session: ActiveSession; onAgain: () => void }) {
  const { t } = useApp();
  const right = questions.filter((q) => isCorrect(q, session.responses[q.id] ?? "")).length;
  const shown = new Set<string>();
  return (
    <div className="space-y-6">
      <h1 className="nb-heading text-3xl">{t("results")}: {right} / {questions.length} {t("correctOf")}</h1>
      <Note pose={right / questions.length >= 0.8 ? "party" : right / questions.length >= 0.5 ? "happy" : "ready"} size="nb-pop w-24">
        {t(right / questions.length >= 0.8 ? "resultGreat" : right / questions.length >= 0.5 ? "resultOk" : "resultLow")} <Kao>{right / questions.length >= 0.8 ? "(ﾉ◕ヮ◕)ﾉ" : right / questions.length >= 0.5 ? "ヽ(・∀・)ノ" : "(｡•ᴗ•｡)"}</Kao>
      </Note>
      <ol className="space-y-6">
        {questions.map((q, i) => {
          const response = session.responses[q.id] ?? "";
          const ok = isCorrect(q, response);
          const passage = q.passageId && !shown.has(q.passageId) ? bank.passages[q.passageId] : undefined;
          if (q.passageId) shown.add(q.passageId);
          return (
            <li key={q.id} className="nb-card space-y-2 p-4">
              {passage && <details><summary className="cursor-pointer py-1 font-semibold">{passage.title}</summary><Material passage={passage} showScript /></details>}
              <p className={`nb-display flex items-center gap-2 text-2xl ${ok ? "text-good" : "text-bad"}`}><PixelIcon name={ok ? "check" : "cross"} className="size-4" /><span className="sr-only">{ok ? "✓" : "✗"}</span>{t("question")} {i + 1} · {q.topic} · {session.seconds[q.id] ?? 0}s</p>
              <p className="whitespace-pre-line">{q.prompt}</p>
              <p className="whitespace-pre-line"><span className="text-muted">{t("yourAnswer")}: </span>{describeAnswer(q, response, t("blank"))}</p>
              {!ok && <p className="whitespace-pre-line"><span className="text-muted">{t("rightAnswer")}: </span>{describeAnswer(q, correctResponse(q), t("blank"))}</p>}
              <p className="max-w-[68ch] bg-lavender p-3">{q.explanation}</p>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap gap-4">
        <button className="btn" onClick={onAgain}>{t("again")}</button>
        <Link className="btn-secondary" href="/">{t("home")}</Link>
      </div>
    </div>
  );
}
