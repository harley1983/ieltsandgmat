"use client";
import { useState } from "react";
import type { Mood } from "@/lib/game";
import { Mascot } from "./Mascot";
import { useApp } from "./Shell";

const TIPS = ["tip1", "tip2", "tip3", "tip4"] as const;

/** The mascot and its speech bubble. Tapping the cat gives another study tip. */
export function Buddy({ mood, message }: { mood: Mood; message: string }) {
  const { t } = useApp();
  const [taps, setTaps] = useState(0);
  return (
    <div className="flex items-center gap-3">
      <button type="button" className="shrink-0 cursor-pointer rounded-full" onClick={() => setTaps((n) => n + 1)} aria-label={t("tapCat")}>
        <span key={taps} className={`block ${taps ? "nb-pop" : ""}`}><Mascot mood={mood} className="size-28 text-ink" /></span>
      </button>
      <p role="status" className="nb-card min-w-0 flex-1 rounded-bl-md! p-3 font-semibold">
        {taps ? t(TIPS[(taps - 1) % TIPS.length]) : message}
      </p>
    </div>
  );
}
