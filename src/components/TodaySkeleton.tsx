import { Mascot } from "./Mascot";
import { Kao } from "./Pixel";

export function TodaySkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <p aria-hidden className="flex items-center gap-4"><Mascot mood="loading" className="w-28" /><Kao>(づ ᴗ _ᴗ)づ</Kao></p>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="nb-skeleton h-28" />)}</div>
      {[0, 1, 2].map((i) => <div key={i} className="nb-skeleton h-20" />)}
    </div>
  );
}
