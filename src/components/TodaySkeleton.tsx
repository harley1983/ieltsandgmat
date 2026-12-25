export function TodaySkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <p aria-hidden className="text-3xl">🐱💤</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="nb-skeleton h-28" />)}</div>
      {[0, 1, 2].map((i) => <div key={i} className="nb-skeleton h-20" />)}
    </div>
  );
}
