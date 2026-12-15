import type { ReactNode } from 'react'

export interface MetricCardProps {
  label: string
  value: number | string
  subtext?: string
  trend?: {
    direction: 'up' | 'down' | 'neutral'
    label: string
  }
  icon?: ReactNode
}

export function MetricCard({ label, value, subtext, trend, icon }: MetricCardProps) {
  return (
    <div className="rounded-xl border border-hairline bg-surface-1 p-5 shadow-xs transition-colors hover:border-accent-subtle">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{label}</p>
        {icon && <span className="text-ink-subtle">{icon}</span>}
      </div>
      <p className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">{value}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        {subtext && <p className="text-xs text-ink-muted">{subtext}</p>}
        {trend && (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
              trend.direction === 'up'
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : trend.direction === 'down'
                  ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                  : 'bg-surface-2 text-ink-muted'
            }`}
          >
            {trend.direction === 'up' && '↑ '}
            {trend.direction === 'down' && '↓ '}
            {trend.label}
          </span>
        )}
      </div>
    </div>
  )
}
