"use client";
import { useState } from "react";
import type { Mood } from "@/lib/game";
import { Mascot } from "./Mascot";
import { Kao } from "./Pixel";
import { useApp } from "./Shell";

const TIPS = ["tip1", "tip2", "tip3", "tip4"] as const;
const FACES: Record<Mood, string> = { sleepy: "(－_－) zzZ", ready: "(｡•ᴗ•｡)", happy: "ヽ(・∀・)ノ", party: "(ﾉ◕ヮ◕)ﾉ" };

/** The mascot and its speech bubble. Tapping the cat gives another study tip. */
export function Buddy({ mood, message }: { mood: Mood; message: string }) {
  const { t } = useApp();
  const [taps, setTaps] = useState(0);
  return (
    <div className="flex items-center gap-4">
      <button type="button" className="shrink-0 cursor-pointer" onClick={() => setTaps((n) => n + 1)} aria-label={t("tapCat")}>
        <span key={taps} className={`block ${taps ? "nb-pop" : ""}`}><Mascot mood={mood} className="w-28 sm:w-36" /></span>
      </button>
      <p role="status" className="nb-card min-w-0 flex-1 p-3 font-medium">
        {taps ? t(TIPS[(taps - 1) % TIPS.length]) : message} <Kao>{taps ? "(づ ᴗ _ᴗ)づ" : FACES[mood]}</Kao>
      </p>
    </div>
  );
}
