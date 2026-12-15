'use client'

import { focusRing } from '@/components/ui/styles'
import type { EmployerCandidate, EmployerCandidateStatus } from '@/features/employers/api'
import { CandidateStatusBadge } from './CandidateStatusBadge'

export interface KanbanCandidateBoardProps {
  candidates: EmployerCandidate[]
  onSelectCandidate?: (candidate: EmployerCandidate) => void
  onSelect?: (candidate: EmployerCandidate) => void
  onAdvanceStatus?: (id: string, nextStatus: EmployerCandidateStatus) => void
  onMoveStage?: (candidate: EmployerCandidate, nextStatus: EmployerCandidateStatus) => void
  movingId?: string | null
}

export const KANBAN_STAGES: {
  key: string
  label: string
  aliases: string[]
  nextDefault?: EmployerCandidateStatus
}[] = [
  { key: 'SUBMITTED', label: 'Received', aliases: ['SUBMITTED', 'RECEIVED'], nextDefault: 'UNDER_REVIEW' },
  { key: 'UNDER_REVIEW', label: 'Under Review', aliases: ['UNDER_REVIEW', 'REVIEWING'], nextDefault: 'SHORTLISTED' },
  { key: 'SHORTLISTED', label: 'Shortlisted', aliases: ['SHORTLISTED'], nextDefault: 'INTERVIEWING' },
  { key: 'INTERVIEWING', label: 'Interviewing', aliases: ['INTERVIEWING'], nextDefault: 'OFFERED' },
  { key: 'OFFERED', label: 'Offered', aliases: ['OFFERED', 'OFFER'], nextDefault: 'HIRED' },
  { key: 'HIRED', label: 'Hired', aliases: ['HIRED'] },
  { key: 'REJECTED', label: 'Declined', aliases: ['REJECTED', 'WITHDRAWN'] },
]

function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return dateString
  }
}

export function KanbanCandidateBoard({
  candidates,
  onSelectCandidate,
  onSelect,
  onAdvanceStatus,
  onMoveStage,
  movingId,
}: KanbanCandidateBoardProps) {
  const handleSelect = onSelectCandidate || onSelect

  function handleStatusChange(candidate: EmployerCandidate, nextStatus: EmployerCandidateStatus) {
    onAdvanceStatus?.(candidate.id, nextStatus)
    onMoveStage?.(candidate, nextStatus)
  }

  return (
    <div className="snap-x snap-mandatory overflow-x-auto pb-4">
      <div className="flex min-w-max gap-4">
        {KANBAN_STAGES.map((col) => {
          const colCandidates = candidates.filter((c) =>
            col.aliases.includes(c.status) || col.key === c.status,
          )

          return (
            <section
              key={col.key}
              data-testid={`kanban-column-${col.key}`}
              aria-label={`${col.label} stage`}
              className="flex w-[min(18rem,calc(100vw-3rem))] shrink-0 snap-start flex-col rounded-xl border border-hairline bg-surface-1 p-3.5 shadow-xs sm:w-72"
            >
              <div className="mb-3 flex items-center justify-between border-b border-hairline pb-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  {col.label}
                </h3>
                <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-semibold text-ink">
                  {colCandidates.length}
                </span>
              </div>

              <div className="flex min-h-[340px] flex-1 flex-col gap-2.5">
                {colCandidates.length === 0 ? (
                  <p className="py-12 text-center text-xs text-ink-muted">
                    No candidates in this stage
                  </p>
                ) : (
                  colCandidates.map((candidate) => {
                    const isMoving = movingId === candidate.id
                    const displayName =
                      candidate.seeker?.name || candidate.applicantName || 'Applicant'

                    return (
                      <div
                        key={candidate.id}
                        className={`group rounded-lg border border-hairline bg-canvas p-3 shadow-xs transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-accent-strong/40 hover:shadow-short motion-reduce:transform-none ${
                          isMoving ? 'opacity-50 pointer-events-none' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelect?.(candidate)}
                          className={`flex w-full flex-col items-start gap-1 text-left ${focusRing} rounded-md`}
                        >
                          <span className="text-sm font-semibold text-ink group-hover:text-accent-strong transition-colors">
                            {displayName}
                          </span>
                          <span className="line-clamp-1 text-xs text-ink-muted font-medium">
                            {candidate.job.title}
                          </span>
                          {candidate.seeker?.headline && (
                            <span className="line-clamp-1 text-[11px] text-ink-muted">
                              {candidate.seeker.headline}
                            </span>
                          )}
                          <div className="mt-2 flex w-full items-center justify-between gap-1">
                            <span className="text-[11px] text-ink-muted">
                              {formatDate(candidate.submittedAt)}
                            </span>
                            <CandidateStatusBadge status={candidate.status} />
                          </div>
                        </button>

                        {/* Status Transition Control */}
                        <div className="mt-2.5 border-t border-hairline pt-2">
                          <label htmlFor={`stage-${candidate.id}`} className="sr-only">
                            Move {displayName} to stage
                          </label>
                          <select
                            id={`stage-${candidate.id}`}
                            aria-label={`Move ${displayName} to stage`}
                            value={candidate.status}
                            disabled={isMoving}
                            onChange={(e) =>
                              handleStatusChange(
                                candidate,
                                e.target.value as EmployerCandidateStatus,
                              )
                            }
                            className="min-h-11 w-full rounded-md border border-hairline bg-surface-1 px-2.5 py-1.5 text-base text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong sm:min-h-10 sm:text-xs"
                          >
                            <option value="RECEIVED">Received</option>
                            <option value="UNDER_REVIEW">Under Review</option>
                            <option value="SHORTLISTED">Shortlisted</option>
                            <option value="INTERVIEWING">Interviewing</option>
                            <option value="OFFERED">Offer Extended</option>
                            <option value="HIRED">Hired</option>
                            <option value="REJECTED">Declined</option>
                          </select>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

export const CandidateKanbanBoard = KanbanCandidateBoard
