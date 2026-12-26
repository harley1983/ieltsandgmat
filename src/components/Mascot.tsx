import type { Mood } from "@/lib/game";
import { Pixels } from "./Pixel";

export type Pose = Mood | "loading" | "empty";

/* Mochi, the study cat, in pixels. Only the left half is drawn; the right half is its mirror. */
const HALF = [
  "..k......",
  "..kk.....",
  "..kyk....",
  "..kyckkkk",
  "..kcccccc",
  ".kccccccc",
  ".kccccccc",
  ".kccccccc",
  ".kccccccc",
  ".kccwwwwk",
  ".kcwwwwww",
  "..kwwwwww",
  "...kkkkkk",
];
const CAT = HALF.map((h) => h + [...h].reverse().join(""));

const EYES = {
  open: ["kk", "kk"], shut: ["..", "kk"], glad: [".k.", "k.k"], up: ["kk", ".."],
};
const MOUTH = { calm: ["k..k", ".kk."], open: ["kkkk", ".yy."], flat: [".kk."] };

const FACE: Record<Pose, { eyes: keyof typeof EYES; mouth: keyof typeof MOUTH }> = {
  sleepy: { eyes: "shut", mouth: "flat" },
  ready: { eyes: "open", mouth: "calm" },
  happy: { eyes: "glad", mouth: "calm" },
  party: { eyes: "glad", mouth: "open" },
  loading: { eyes: "up", mouth: "flat" },
  empty: { eyes: "open", mouth: "flat" },
};

export function Mascot({ mood, className = "" }: { mood: Pose; className?: string }) {
  const { eyes, mouth } = FACE[mood];
  const wide = eyes === "glad";
  return (
    <svg viewBox="0 -4 22 18" className={`mochi ${className}`} shapeRendering="crispEdges" aria-hidden>
      <Pixels rows={CAT} x={2} />
      <g className={eyes === "open" ? "mochi-eyes" : undefined}>
        <Pixels rows={EYES[eyes]} x={6} y={6} />
        <Pixels rows={EYES[eyes]} x={wide ? 13 : 14} y={6} />
      </g>
      <Pixels rows={MOUTH[mouth]} x={9} y={10} />
      <g className="text-ink"><Pixels rows={["xx", "..", "xx"]} x={1} y={8} /><Pixels rows={["xx", "..", "xx"]} x={19} y={8} /></g>
      {mood === "party" && <Pixels x={8} y={-4} rows={["..yy..", "..bb..", ".bbbb.", ".yyyy.", "bbbbbb"]} />}
      {mood === "sleepy" && <g className="text-ink"><Pixels x={17} y={-3} rows={["xxxx", "..x.", ".x..", "xxxx"]} /></g>}
      {mood === "empty" && <g className="text-ink"><Pixels x={18} y={-3} rows={["xxx", "..x", ".x.", "...", ".x."]} /></g>}
      {mood === "loading" && <g className="mochi-dots text-ink"><Pixels x={7} y={-2} rows={["x..x..x"]} /></g>}
    </svg>
  );
}
