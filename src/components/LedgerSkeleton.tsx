/** Skeleton del libro de carreras: mismas columnas que RaceLedger. */
export default function LedgerSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="program-sheet overflow-hidden" aria-hidden="true">
      <div className="hidden sm:grid grid-cols-[3.25rem_2.25rem_minmax(0,1fr)_8rem_7.5rem_1.5rem] gap-3 border-b border-border px-4 py-2.5">
        {[12, 9, 30, 14, 12, 4].map((w, i) => (
          <div key={i} className="h-2 bg-surface-secondary" style={{ width: `${w * 4}px` }} />
        ))}
      </div>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="grid grid-cols-[2.75rem_2rem_minmax(0,1fr)_1.25rem] sm:grid-cols-[3.25rem_2.25rem_minmax(0,1fr)_8rem_7.5rem_1.5rem] items-center gap-3 px-4 py-3.5 border-b border-border last:border-b-0"
        >
          <div className="h-7 w-8 bg-surface-secondary animate-pulse" />
          <div className="h-8 w-8 bg-surface-secondary animate-pulse" />
          <div className="h-3.5 w-3/4 bg-surface-secondary animate-pulse" />
          <div className="hidden sm:block h-3 w-2/3 bg-surface-secondary animate-pulse" />
          <div className="hidden sm:block h-3.5 w-1/2 bg-surface-secondary animate-pulse" />
          <div className="hidden sm:block h-4 w-4 bg-surface-secondary animate-pulse justify-self-end" />
        </div>
      ))}
    </div>
  );
}
