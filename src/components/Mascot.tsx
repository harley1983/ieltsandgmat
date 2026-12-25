import type { Mood } from "@/lib/game";

/** Mochi, the study cat. Drawn here so the app has no outside artwork. */
export function Mascot({ mood, className = "" }: { mood: Mood; className?: string }) {
  const line = { stroke: "#1a1a1a", strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <path d="M93 98c22 0 24-28 10-34" fill="none" {...line} />
      <path d="M24 52L20 14l28 18h24l28-18-4 38c6 8 9 16 9 25 0 24-20 33-45 33S15 101 15 77c0-9 3-17 9-25z" fill="#f28b76" {...line} />
      <path d="M28 26l2 16 11-8zM92 26l-2 16-11-8z" fill="#ffd84d" />
      <ellipse cx="60" cy="86" rx="28" ry="21" fill="#fbfaf4" />
      {mood === "sleepy" ? (
        <path d="M34 66q8 6 16 0M70 66q8 6 16 0" fill="none" {...line} />
      ) : mood === "party" || mood === "happy" ? (
        <path d="M34 68q8-10 16 0M70 68q8-10 16 0" fill="none" {...line} />
      ) : (
        <g fill="#1a1a1a"><circle cx="42" cy="65" r="6" /><circle cx="78" cy="65" r="6" /></g>
      )}
      <path d="M56 76h8l-4 5z" fill="#1a1a1a" {...line} strokeWidth={2} />
      <path d={mood === "party" || mood === "happy" ? "M48 85q12 18 24 0z" : "M50 87q5 6 10 0q5 6 10 0"} fill={mood === "party" || mood === "happy" ? "#f9c6d4" : "none"} {...line} />
      <path d="M8 74l18 3M9 90l18-4M112 74l-18 3M111 90l-18-4" fill="none" {...line} strokeWidth={3} />
      {mood === "party" && <path d="M60 2l-13 30h26z" fill="#4a5fd6" {...line} />}
      {mood === "sleepy" && <text x="96" y="14" fontSize="18" fontWeight="700" fill="currentColor">z</text>}
    </svg>
  );
}
