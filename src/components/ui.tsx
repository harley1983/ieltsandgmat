import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Mascot, type Pose } from "./Mascot";
import { Kao } from "./Pixel";

const TONES = { paper: "bg-surface text-ink", yellow: "bg-yellow text-on-tint", coral: "bg-coral text-on-tint", blue: "bg-blue text-(--on-blue)", lavender: "bg-lavender text-ink", mint: "bg-mint text-on-tint", pink: "bg-pink text-on-tint" };
export type Tone = keyof typeof TONES;

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`nb-card p-4 ${className}`} {...props} />;
}

/** A card that looks like a small desktop window. */
export function Win({ file, className = "", children }: { file: string; className?: string; children: ReactNode }) {
  return (
    <div className="nb-card">
      <div aria-hidden className="nb-titlebar"><i /><i /><i /><span className="min-w-0 truncate">{file}</span></div>
      <div className={`p-4 ${className}`}>{children}</div>
    </div>
  );
}

/** A tilted black label used as a section heading. */
export function Heading({ as: As = "h2", className = "text-2xl", children }: { as?: "h1" | "h2"; className?: string; children: ReactNode }) {
  return <As className={`nb-heading ${className}`}>{children}</As>;
}

/** A link that looks like a button. */
export function Button({ tone = "coral", className = "", ...props }: ComponentProps<typeof Link> & { tone?: Tone }) {
  return <Link className={`nb-btn nb-press ${TONES[tone]} ${className}`} {...props} />;
}

export function Pill({ tone = "paper", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`nb-pill ${TONES[tone]}`}>{children}</span>;
}

/** Coloured section label: GMAT blue, IELTS coral, review yellow. */
export function Tag({ kind }: { kind: "GMAT" | "IELTS" | "REVIEW" }) {
  return <Pill tone={kind === "GMAT" ? "blue" : kind === "IELTS" ? "coral" : "yellow"}>{kind}</Pill>;
}

/** A row of figures inside one card. */
export function StatGroup({ children }: { children: ReactNode }) {
  return <div className="nb-card nb-stats">{children}</div>;
}

export function StatCard({ label, value, tone = "paper", children }: { label: string; value: ReactNode; tone?: Tone; children?: ReactNode }) {
  // yellow is a light fill in both themes, so its caption switches to the dark ink
  return (
    <div className={`flex min-w-0 flex-col justify-center gap-1 ${TONES[tone]}`}>
      <span className="flex flex-wrap items-center gap-2"><span className="nb-number text-6xl">{value}</span>{children}</span>
      <span className={`nb-label ${tone === "paper" ? "" : "text-on-tint!"}`}>{label}</span>
    </div>
  );
}

/** The top of a screen: tilted title, a kaomoji and an optional line of help. */
export function PageTitle({ title, face, children }: { title: string; face: string; children?: ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3"><Heading as="h1" className="text-4xl">{title}</Heading><Kao>{face}</Kao></div>
      {children && <p className="max-w-[68ch] text-muted">{children}</p>}
    </div>
  );
}

/** Mochi with a message, for empty, waiting and success states. */
export function Note({ pose, size = "w-20", children }: { pose: Pose; size?: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <Mascot mood={pose} className={`shrink-0 ${size}`} />
      <div className="nb-card min-w-0 p-3 font-medium">{children}</div>
    </div>
  );
}
