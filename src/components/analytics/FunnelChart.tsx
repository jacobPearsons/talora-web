export interface FunnelChartProps {
  data: {
    received: number
    underReview: number
    shortlisted: number
    interviewing: number
    offered: number
    hired: number
    rejected?: number
  }
}

export function FunnelChart({ data }: FunnelChartProps) {
  const max = Math.max(data.received, 1)

  const stages = [
    { label: 'Received', count: data.received, color: 'bg-accent-strong' },
    { label: 'Under Review', count: data.underReview, color: 'bg-sky-600 dark:bg-sky-500' },
    { label: 'Shortlisted', count: data.shortlisted, color: 'bg-indigo-600 dark:bg-indigo-500' },
    { label: 'Interviewing', count: data.interviewing, color: 'bg-amber-600 dark:bg-amber-500' },
    { label: 'Offered', count: data.offered, color: 'bg-emerald-600 dark:bg-emerald-500' },
    { label: 'Hired', count: data.hired, color: 'bg-emerald-700 dark:bg-emerald-400' },
  ]

  return (
    <div className="space-y-4">
      {/* Visual Funnel Bars */}
      <div className="space-y-3" aria-hidden="true">
        {stages.map((stage) => {
          const percent = Math.round((stage.count / max) * 100)
          return (
            <div key={stage.label}>
              <div className="flex justify-between text-xs font-medium text-ink">
                <span>{stage.label}</span>
                <span>
                  {stage.count} ({percent}%)
                </span>
              </div>
              <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-surface-2">
                <div
                  className={`h-full rounded-full ${stage.color} transition-[width] duration-300 motion-reduce:transition-none`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Screen Reader & Accessible Table Alternative */}
      <table className="sr-only">
        <caption>Hiring pipeline candidate conversion stages</caption>
        <thead>
          <tr>
            <th scope="col">Stage</th>
            <th scope="col">Candidate Count</th>
            <th scope="col">Conversion Percentage</th>
          </tr>
        </thead>
        <tbody>
          {stages.map((stage) => {
            const percent = Math.round((stage.count / max) * 100)
            return (
              <tr key={stage.label}>
                <th scope="row">{stage.label}</th>
                <td>{stage.count}</td>
                <td>{percent}%</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
