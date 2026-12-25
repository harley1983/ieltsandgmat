export type Settings = {
  examDates: { ielts: string; gmat: string };
  targets: { ielts: number; gmat: number };
  last: { listening: number; reading: number; writing: number; speaking: number };
  minutes: { weekday: number; weekend: number };
  gmatShare: number;
  lang: "en" | "vi";
  theme: "system" | "light" | "dark";
};

export const DEFAULT_SETTINGS: Settings = {
  examDates: { ielts: "2027-02-06", gmat: "2027-02-27" },
  targets: { ielts: 8, gmat: 755 },
  last: { listening: 7.5, reading: 7, writing: 5, speaking: 7 },
  minutes: { weekday: 120, weekend: 180 },
  gmatShare: 0.6,
  lang: "en",
  theme: "system",
};

export type TaskKind = "writing1" | "writing2" | "reading" | "listening" | "quant" | "verbal" | "data" | "review";
export type PlanTask = { kind: TaskKind; minutes: number; href: string };

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function daysUntil(date: string, today: Date): number {
  const [y, m, d] = date.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 864e5);
}

const round5 = (n: number) => Math.max(10, Math.round(n / 5) * 5);

/** Splits today's minutes between the exams. An exam that has passed gives its time to the other one. */
export function dailyPlan(s: Settings, today: Date): PlanTask[] {
  const weekend = today.getDay() === 0 || today.getDay() === 6;
  const total = weekend ? s.minutes.weekend : s.minutes.weekday;
  const gmatOpen = daysUntil(s.examDates.gmat, today) >= 0;
  const ieltsOpen = daysUntil(s.examDates.ielts, today) >= 0;
  const share = gmatOpen && ieltsOpen ? s.gmatShare : gmatOpen ? 1 : ieltsOpen ? 0 : s.gmatShare;
  const review = 15;
  const gmat = (total - review) * share;
  const ielts = total - review - gmat;
  const dayNumber = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 864e5);
  const sections = ["quant", "verbal", "data"] as const;
  const first = sections[dayNumber % 3], second = sections[(dayNumber + 1) % 3];
  const tasks: PlanTask[] = [];
  if (ielts > 0) {
    const task = dayNumber % 3 === 0 ? 1 : 2;
    const other = dayNumber % 2 === 0 ? "reading" : "listening";
    tasks.push({ kind: task === 1 ? "writing1" : "writing2", minutes: round5(ielts / 2), href: `/writing?task=${task}` });
    tasks.push({ kind: other, minutes: round5(ielts / 2), href: `/session?exam=ielts&section=${other}` });
  }
  if (gmat > 0) {
    tasks.push({ kind: first, minutes: round5(gmat * 0.6), href: `/session?exam=gmat&section=${first}` });
    tasks.push({ kind: second, minutes: round5(gmat * 0.4), href: `/session?exam=gmat&section=${second}` });
  }
  tasks.push({ kind: "review", minutes: review, href: "/mistakes" });
  return tasks;
}

/** Consecutive days with practice, ending today or yesterday. */
export function streak(days: Iterable<string>, today: Date): number {
  const set = new Set(days);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  if (!set.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (set.has(dayKey(cursor))) { count++; cursor.setDate(cursor.getDate() - 1); }
  return count;
}
