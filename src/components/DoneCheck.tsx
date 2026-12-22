"use client";
import { useEffect, useState } from "react";

const BITS = [[-22, -18, "yellow"], [20, -22, "coral"], [26, 4, "blue"], [14, 22, "mint"], [-18, 20, "pink"], [-28, 0, "coral"], [0, -28, "blue"], [0, 26, "yellow"]] as const;

/** Shows whether a task is done. The bounce and confetti play once, the first time it is seen as done. */
export function DoneCheck({ done, id }: { done: boolean; id: string }) {
  const [celebrate, setCelebrate] = useState(false);
  useEffect(() => {
    if (!done) return;
    const key = `celebrated:${id}`;
    const frame = requestAnimationFrame(() => {
      try {
        if (localStorage.getItem(key)) return;
        localStorage.setItem(key, "1");
      } catch {}
      setCelebrate(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [done, id]);
  return (
    <span aria-hidden className="relative grid size-8 shrink-0 place-items-center">
      <span className={`grid size-8 place-items-center rounded-[10px] border-[2.5px] border-edge ${done ? "bg-mint" : "bg-surface"} ${celebrate ? "nb-pop" : ""}`}>
        {done && <svg viewBox="0 0 24 24" className="size-5 text-on-tint" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path className="nb-tick" d="M5 13l4.5 4.5L19 7" /></svg>}
      </span>
      {celebrate && BITS.map(([x, y, c], i) => <span key={i} className="nb-confetti" style={{ "--x": `${x}px`, "--y": `${y}px`, background: `var(--${c})` } as React.CSSProperties} />)}
    </span>
  );
}
