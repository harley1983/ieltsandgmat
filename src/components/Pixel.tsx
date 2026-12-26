/** Pixel art drawn as SVG squares: one character is one pixel. */
const INK: Record<string, string> = { k: "#111111", c: "var(--coral)", w: "#fffdf6", y: "var(--yellow)", b: "var(--blue)", x: "currentColor" };

export function Pixels({ rows, x = 0, y = 0 }: { rows: string[]; x?: number; y?: number }) {
  return rows.flatMap((row, j) =>
    // join neighbours of one colour into a single rectangle
    [...row.matchAll(/([kcwybx])\1*/g)].map((m) => <rect key={`${x}-${y}-${j}-${m.index}`} x={x + m.index} y={y + j} width={m[0].length} height={1} fill={INK[m[1]]} />));
}

const ICONS = {
  heart: [".xx.xx.", "xxxxxxx", "xxxxxxx", ".xxxxx.", "..xxx..", "...x..."],
  star: ["...x...", "...x...", "xxxxxxx", ".xxxxx.", "..xxx..", ".xx.xx.", ".x...x."],
  lock: ["..xxx..", ".x...x.", ".x...x.", "xxxxxxx", "xxx.xxx", "xxx.xxx", "xxxxxxx"],
  flag: [".xxxxx.", ".xxxxxx", ".xxxxx.", ".x.....", ".x.....", ".x.....", "xxx...."],
  pencil: [".....xx", "....xxx", "...xxx.", "..xxx..", ".xxx...", "xxx....", "xx....."],
  flame: ["...x...", "..xx...", "..xxx.x", ".xxxxxx", "xxx.xxx", "xx...xx", ".xxxxx."],
  bolt: ["....xx.", "...xx..", "..xx...", ".xxxxx.", "...xx..", "..xx...", ".xx...."],
  trophy: ["xxxxxxx", "x.xxx.x", "x.xxx.x", ".xxxxx.", "...x...", "..xxx..", ".xxxxx."],
  home: ["...x...", "..xxx..", ".xxxxx.", "xxxxxxx", ".x...x.", ".x.x.x.", ".xxxxx."],
  target: ["..xxx..", ".x...x.", "x..x..x", "x.xxx.x", "x..x..x", ".x...x.", "..xxx.."],
  loop: ["..xxxx.", ".x....x", "xxx...x", ".x....x", "......x", ".x...x.", "..xxx.."],
  check: [".......", "......x", ".....xx", "x...xx.", "xx.xx..", ".xxx...", "..x...."],
  cross: ["xx...xx", "xxx.xxx", ".xxxxx.", "..xxx..", ".xxxxx.", "xxx.xxx", "xx...xx"],
  sliders: [".x.....", "xxxxxxx", ".x.....", ".......", ".....x.", "xxxxxxx", ".....x."],
} satisfies Record<string, string[]>;
export type IconName = keyof typeof ICONS;

export function PixelIcon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return <svg viewBox="0 0 7 7" className={`shrink-0 ${className}`} shapeRendering="crispEdges" aria-hidden><Pixels rows={ICONS[name]} /></svg>;
}

/** A progress bar made of blocks. The caller gives it the accessible name. */
export function PixelBar({ value, max, blocks = 20, ...aria }: { value: number; max: number; blocks?: number } & React.AriaAttributes & { role: "progressbar" | "img" }) {
  const filled = Math.round((Math.min(value, max) / max) * blocks);
  return (
    <span className="pixel-bar" {...aria}>
      {Array.from({ length: blocks }, (_, i) => <i key={i} className={i < filled ? "on" : ""} />)}
    </span>
  );
}

/** Japanese emoticon, kept on one line and hidden from screen readers. */
export function Kao({ children, className = "" }: { children: string; className?: string }) {
  return <span aria-hidden className={`kaomoji ${className}`}>{children}</span>;
}
