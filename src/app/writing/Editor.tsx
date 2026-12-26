"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useRef, useState } from "react";
import { Material } from "@/components/Material";
import { useApp } from "@/components/Shell";
import { Kao } from "@/components/Pixel";
import { Heading, Note, Win } from "@/components/ui";
import { dayKey } from "@/lib/plan";
import type { Question, Passage } from "@/lib/schema";
import { buildFeedbackRequest, parseFeedback, taskBand, wordCount } from "@/lib/scoring";
import { db, type Essay } from "@/lib/store";

const FEEDBACK_URL = process.env.NEXT_PUBLIC_FEEDBACK_URL ?? "https://claude.ai/artifact/QVqjavpYGEqhQpwXh4825D";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Editor({ question, passage }: { question: Question; passage?: Passage }) {
  const { t } = useApp();
  const task = question.task!;
  const [text, setText] = useState<string>();
  const [seconds, setSeconds] = useState(0);
  const [essayId, setEssayId] = useState<string>();
  const touched = useRef(false);
  const essays = useLiveQuery(() => db.essays.where("questionId").equals(question.id).reverse().sortBy("at"), [question.id]);

  useEffect(() => {
    let live = true;
    void db.drafts.get(question.id).then((d) => { if (live) { setText(d?.text ?? ""); setSeconds(d?.seconds ?? 0); } });
    return () => { live = false; };
  }, [question.id]);

  useEffect(() => {
    if (text === undefined || essayId) return;
    const timer = setInterval(() => { if (touched.current && !document.hidden) setSeconds((s) => s + 1); }, 1000);
    return () => clearInterval(timer);
  }, [text === undefined, essayId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (touched.current && text !== undefined) void db.drafts.put({ questionId: question.id, text, seconds, updatedAt: Date.now() });
  }, [text, seconds, question.id]);

  if (text === undefined) return null;
  const limit = task === 1 ? 20 : 40;
  const min = task === 1 ? 150 : 250;
  const words = wordCount(text);
  const current = essays?.find((e) => e.id === essayId);

  const finish = async () => {
    const now = new Date();
    const essay: Essay = { id: `e${now.getTime()}`, questionId: question.id, task, text, seconds, at: now.getTime(), day: dayKey(now) };
    await db.essays.put(essay);
    await db.drafts.delete(question.id);
    touched.current = false;
    setEssayId(essay.id);
  };

  return (
    <div className="space-y-4">
      {passage && <Win file="data.csv"><Material passage={passage} /></Win>}
      <Win file={`task${task}.txt`}><p className="max-w-[68ch] whitespace-pre-line">{question.prompt}</p></Win>
      {current ? (
        <>
          <Note pose="party">{t("submitted")} <Kao>(ﾉ◕ヮ◕)ﾉ</Kao></Note>
          <EssayView essay={current} question={question} passage={passage} />
          <button className="btn-secondary" onClick={() => { setEssayId(undefined); setText(""); setSeconds(0); }}>{t("newEssay")}</button>
        </>
      ) : (
        <>
          <div className="flex justify-between gap-3 text-sm tabular-nums">
            <span className={words >= min ? "text-good" : "text-muted"}>{words} {t("words")} ({t("minWords")} {min})</span>
            <span className={seconds > limit * 60 ? "text-bad" : "text-muted"}>{clock(seconds)} / {limit}:00</span>
          </div>
          <textarea className="field min-h-80" aria-label={t(task === 1 ? "writing1" : "writing2")} spellCheck={false} value={text}
            onChange={(e) => { touched.current = true; setText(e.target.value); }} />
          <p className="text-sm text-muted">{t("saved")}</p>
          <button className="btn" disabled={words < 20} onClick={() => void finish()}>{t("done")}</button>
          <p className="text-sm text-muted">{t("showModel")}</p>
        </>
      )}
      {!current && !!essays?.length && (
        <section className="space-y-4"><Heading>{t("history")}</Heading>
          {essays.map((e) => (
            <details key={e.id} className="nb-card px-3">
              <summary className="cursor-pointer py-3">{e.day} · {wordCount(e.text)} {t("words")}{e.feedback ? ` · ${t("band")} ${taskBand(e.feedback.bands).toFixed(1)}` : ""}</summary>
              <EssayView essay={e} question={question} passage={passage} />
            </details>
          ))}
        </section>
      )}
    </div>
  );
}

function EssayView({ essay, question, passage }: { essay: Essay; question: Question; passage?: Passage }) {
  const { t } = useApp();
  const [status, setStatus] = useState<"" | "copied" | "copyFailed">("");
  const [pasted, setPasted] = useState("");
  const [bad, setBad] = useState(false);
  const request = buildFeedbackRequest({
    id: essay.id, task: essay.task, prompt: question.prompt, essay: essay.text,
    data: passage?.figure ? JSON.stringify(passage.figure) : undefined,
  });
  const copy = () => navigator.clipboard.writeText(request).then(() => setStatus("copied"), () => setStatus("copyFailed"));
  const save = async () => {
    const feedback = parseFeedback(pasted);
    if (!feedback || feedback.id !== essay.id) return setBad(true);
    await db.essays.update(essay.id, { feedback });
    setBad(false);
    setPasted("");
  };
  const f = essay.feedback;
  return (
    <div className="space-y-4 py-2">
      <p className="max-w-[68ch] whitespace-pre-line bg-lavender p-3">{essay.text}</p>
      {f ? (
        <div className="space-y-3">
          <p className="nb-number text-4xl">{t("band")} {taskBand(f.bands).toFixed(1)}</p>
          <dl>{([["taskAch", f.bands.task], ["coherence", f.bands.coherence], ["lexis", f.bands.lexis], ["grammar", f.bands.grammar]] as const).map(([k, v]) => (
            <div key={k} className="flex justify-between border-b-2 border-line py-1"><dt>{t(k)}</dt><dd className="tabular-nums">{v.toFixed(1)}</dd></div>
          ))}</dl>
          <p>{f.summary}</p>
          <h3 className="nb-display text-2xl">{t("errors")}</h3>
          <ul className="space-y-2">{f.errors.map((x, i) => <li key={i}><s className="text-bad">{x.quote}</s> → <strong>{x.fix}</strong><span className="block text-muted">{x.why}</span></li>)}</ul>
          <h3 className="nb-display text-2xl">{t("rewrite")}</h3>
          <p className="bg-lavender p-3">{f.rewrite}</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-3">
            <button className="btn" onClick={() => void copy()}>{t("getFeedback")}</button>
            {FEEDBACK_URL && <a className="btn-secondary" href={FEEDBACK_URL} target="_blank" rel="noreferrer">{t("openFeedback")}</a>}
          </div>
          {status && <p role="status">{t(status)} {status === "copied" && <Kao>(｡•ᴗ•｡)</Kao>}</p>}
          {status === "copyFailed" && <textarea className="field h-32" readOnly value={request} onFocus={(e) => e.target.select()} />}
          <label className="block">{t("pasteBack")}<textarea className="field mt-1 h-24" value={pasted} onChange={(e) => setPasted(e.target.value)} /></label>
          {bad && <p role="alert" className="text-bad">{t("badResult")}</p>}
          <button className="btn-secondary" disabled={!pasted.trim()} onClick={() => void save()}>{t("saveResult")}</button>
        </div>
      )}
      <details><summary className="cursor-pointer py-2 font-semibold">{t("selfCheck")}</summary>
        <ul>{(["check1", "check2", "check3", "check4"] as const).map((k) => <li key={k}><label className="flex min-h-11 items-center gap-3 py-2"><input type="checkbox" className="mt-1 size-5 shrink-0" />{t(k)}</label></li>)}</ul>
      </details>
      <details><summary className="cursor-pointer py-2 font-semibold">{t("model")}</summary>
        <p className="max-w-[68ch] whitespace-pre-line">{question.explanation}</p>
      </details>
    </div>
  );
}
