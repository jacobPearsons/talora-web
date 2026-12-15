import { Check, XCircle } from 'lucide-react'
import type { ApplicationStatus } from '@/lib/api/types'

interface ApplicationStageTimelineProps {
  currentStatus: ApplicationStatus
  updatedAt?: string
  className?: string
}

const ORDERED_STAGES = [
  { key: 'SUBMITTED', label: 'Submitted', aliases: ['SUBMITTED', 'RECEIVED'] },
  { key: 'REVIEWING', label: 'Reviewing', aliases: ['REVIEWING', 'UNDER_REVIEW', 'SHORTLISTED'] },
  { key: 'INTERVIEWING', label: 'Interviewing', aliases: ['INTERVIEWING'] },
  { key: 'OFFER', label: 'Offer Extended', aliases: ['OFFER', 'OFFERED', 'HIRED'] },
] as const

export function ApplicationStageTimeline({
  currentStatus,
  className = '',
}: ApplicationStageTimelineProps) {
  if (currentStatus === 'WITHDRAWN') {
    return (
      <div className={`flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2 text-xs text-ink-muted ${className}`.trim()}>
        <XCircle className="h-4 w-4 text-ink-muted" aria-hidden="true" />
        <span>Application Withdrawn</span>
      </div>
    )
  }

  if (currentStatus === 'REJECTED') {
    return (
      <div className={`flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2 text-xs text-ink-muted ${className}`.trim()}>
        <XCircle className="h-4 w-4 text-warning" aria-hidden="true" />
        <span>Not Selected</span>
      </div>
    )
  }

  const currentIndex = ORDERED_STAGES.findIndex(
    (s) => s.key === currentStatus || (s.aliases as readonly string[]).includes(currentStatus),
  )
  const effectiveIndex = currentIndex === -1 ? 0 : currentIndex

  return (
    <nav aria-label="Application hiring progress" className={`w-full overflow-x-auto pb-1 ${className}`.trim()}>
      <ol className="flex min-w-[20rem] items-center justify-between gap-2">
        {ORDERED_STAGES.map((stage, idx) => {
          const isCompleted = idx < effectiveIndex
          const isCurrent = idx === effectiveIndex

          return (
            <li
              key={stage.key}
              data-testid={`step-${stage.key}`}
              data-current={isCurrent ? 'true' : undefined}
              className="flex flex-1 items-center gap-2"
            >
              <div className="flex flex-col items-center gap-1">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                    isCompleted
                      ? 'bg-trust text-canvas'
                      : isCurrent
                        ? 'border-2 border-accent-strong bg-surface-1 text-accent-strong ring-2 ring-accent-strong/20 ring-offset-2 ring-offset-canvas'
                        : 'border border-hairline bg-surface-2 text-ink-muted'
                  }`}
                  aria-hidden="true"
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <span
                  className={`text-[11px] font-medium ${
                    isCurrent ? 'font-semibold text-ink' : isCompleted ? 'text-ink' : 'text-ink-muted'
                  }`}
                >
                  {stage.label}
                </span>
              </div>
              {idx < ORDERED_STAGES.length - 1 && (
                <div
                  className={`h-0.5 flex-1 transition-colors ${
                    idx < effectiveIndex ? 'bg-trust' : 'bg-hairline'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
