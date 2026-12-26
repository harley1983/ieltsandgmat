import type { IconName } from "@/components/Pixel";
import type { Attempt, Essay } from "./store";

/** Game points are worked out from practice that is already saved, so nothing new is stored. */
export const XP = { answer: 2, correct: 10, essay: 50 } as const;

const sum = (attempts: Attempt[], essays: Essay[]) =>
  attempts.reduce((n, a) => n + (a.response.replace(/\|/g, "") ? (a.correct ? XP.correct : XP.answer) : 0), 0) + essays.length * XP.essay;

/** Level n needs 100 x n XP to reach level n + 1. */
export function level(xp: number) {
  let n = 1, start = 0;
  while (xp >= start + 100 * n) start += 100 * n++;
  return { level: n, into: xp - start, needed: 100 * n };
}

export type Mood = "sleepy" | "ready" | "happy" | "party";

export function mood(doneTasks: number, totalTasks: number, activeToday: boolean, streakDays: number): Mood {
  if (totalTasks > 0 && doneTasks >= totalTasks) return "party";
  if (activeToday) return "happy";
  return streakDays > 0 ? "ready" : "sleepy";
}

export function progress(attempts: Attempt[], essays: Essay[], today: string) {
  const total = sum(attempts, essays);
  const todayXp = sum(attempts.filter((a) => a.day === today), essays.filter((e) => e.day === today));
  return { total, todayXp, ...level(total) };
}

export type Badge = { id: "first" | "streak3" | "streak7" | "essay" | "hundred"; icon: IconName; earned: boolean };

export function badges(attempts: Attempt[], essays: Essay[], streakDays: number): Badge[] {
  return [
    { id: "first", icon: "flag", earned: attempts.length + essays.length > 0 },
    { id: "essay", icon: "pencil", earned: essays.length > 0 },
    { id: "streak3", icon: "flame", earned: streakDays >= 3 },
    { id: "streak7", icon: "star", earned: streakDays >= 7 },
    { id: "hundred", icon: "trophy", earned: attempts.filter((a) => a.correct).length >= 100 },
  ];
}
