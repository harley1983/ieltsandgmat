"use client";
import { useEffect, useState } from "react";
import type { Passage } from "@/lib/schema";
import { useApp } from "./Shell";

/** Passage text, chart or table, and the listening recording. */
export function Material({ passage, showScript = false }: { passage: Passage; showScript?: boolean }) {
  return (
    <div className="space-y-3">
      <h2 className="nb-display text-2xl">{passage.title}</h2>
      {passage.text && (
        <div className="max-w-[68ch] space-y-3 whitespace-pre-line">{passage.text.replace(/\*\*/g, "")}</div>
      )}
      {(passage.audio || passage.audioUrl) && <Recording passage={passage} showScript={showScript} />}
      {passage.figure && <Figure figure={passage.figure} caption={passage.title} />}
    </div>
  );
}

function Recording({ passage, showScript }: { passage: Passage; showScript: boolean }) {
  const { t } = useApp();
  const [playing, setPlaying] = useState(false);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  useEffect(() => () => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }, [passage]);
  if (passage.audioUrl) return <audio controls src={passage.audioUrl} className="w-full" />;
  const toggle = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (playing) return setPlaying(false);
    const lines = passage.audio!.split("\n").filter(Boolean);
    lines.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(line);
      u.lang = "en-GB";
      u.rate = 0.95;
      u.pitch = lines.length > 1 && i % 2 ? 0.85 : 1.05; // two voices for a dialogue
      if (i === lines.length - 1) u.onend = () => setPlaying(false);
      synth.speak(u);
    });
    setPlaying(true);
  };
  return (
    <div className="space-y-2">
      {canSpeak ? (
        <button className="btn" onClick={toggle}>{playing ? t("stop") : t("play")}</button>
      ) : (
        <p className="text-muted">{t("noVoice")}</p>
      )}
      {(showScript || !canSpeak) && (
        <details open={!canSpeak}>
          <summary className="cursor-pointer py-2">{t("transcript")}</summary>
          <p className="whitespace-pre-line">{passage.audio}</p>
        </details>
      )}
    </div>
  );
}

function Figure({ figure, caption }: { figure: NonNullable<Passage["figure"]>; caption: string }) {
  const { columns, rows, kind } = figure;
  const table = (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead><tr>{columns.map((c) => <th key={c} scope="col" className="border-b border-line px-2 py-2 text-left align-bottom font-semibold">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className="border-b border-line px-2 py-2">{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
  if (kind === "table") return table;
  const max = Math.max(...rows.flatMap((r) => r.slice(1).map(Number)));
  const series = columns.slice(1);
  return (
    <figure className="space-y-3">
      {series.length > 1 && (
        <ul className="flex gap-4 text-sm">{series.map((s, i) => (
          <li key={s} className="flex items-center gap-2"><span className={`size-3 border-2 border-edge ${i ? "bg-series-2" : "bg-series-1"}`} />{s}</li>
        ))}</ul>
      )}
      <div className="space-y-2" aria-hidden>
        {rows.map((r) => (
          <div key={r[0]} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-center gap-3 text-sm">
            <span>{r[0]}</span>
            <div className="space-y-0.5">
              {r.slice(1).map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className={`h-3.5 border-2 border-edge ${i ? "bg-series-2" : "bg-series-1"}`} style={{ width: `${(Number(v) / max) * 85}%` }} />
                  <span className="tabular-nums">{v}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <details><summary className="cursor-pointer text-sm text-muted">Table</summary>{table}</details>
    </figure>
  );
}
