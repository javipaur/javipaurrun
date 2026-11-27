import LedgerSkeleton from "@/components/LedgerSkeleton";

export default function CalendarLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8">
      <div className="mb-8 border-b-2 border-text-primary pb-5">
        <div className="h-3 w-32 bg-surface-secondary animate-pulse mb-2" />
        <div className="h-9 w-64 bg-surface-secondary animate-pulse mb-2" />
        <div className="h-3.5 w-40 bg-surface-secondary animate-pulse" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        <div className="hidden lg:block">
          <div className="program-sheet p-5 sticky top-24 space-y-5">
            <div className="h-3 w-16 bg-surface-secondary animate-pulse" />
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-9 bg-surface-secondary animate-pulse" />
            ))}
          </div>
        </div>
        <LedgerSkeleton count={8} />
      </div>
    </div>
  );
}
