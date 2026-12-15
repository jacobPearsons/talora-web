export function JobCardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading role details"
      className="flex flex-col justify-between rounded-xl border border-hairline bg-surface-1 p-6 shadow-xs animate-pulse"
    >
      <span className="sr-only">Loading role details...</span>
      <div>
        <div className="flex items-center justify-between gap-4">
          <div className="h-4 w-28 rounded bg-surface-2" />
          <div className="h-4 w-16 rounded-full bg-surface-2" />
        </div>
        <div className="mt-3 h-6 w-3/4 rounded bg-surface-2" />
        <div className="mt-2 h-4 w-1/2 rounded bg-surface-2" />
        <div className="mt-4 space-y-2">
          <div className="h-3 w-full rounded bg-surface-2" />
          <div className="h-3 w-5/6 rounded bg-surface-2" />
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
        <div className="h-4 w-24 rounded bg-surface-2" />
        <div className="h-4 w-20 rounded bg-surface-2" />
      </div>
    </div>
  )
}
