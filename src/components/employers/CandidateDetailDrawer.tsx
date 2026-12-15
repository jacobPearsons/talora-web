'use client'

import Link from 'next/link'
import {
  Briefcase,
  Calendar,
  CalendarClock,
  ClipboardList,
  Download,
  ExternalLink,
  FileText,
  Mail,
  Phone,
} from 'lucide-react'
import { Button, Drawer, focusRing } from '@/components/ui'
import { safeExternalHref } from '@/lib/images'
import type { EmployerCandidate } from '@/features/employers/api'
import { CandidateStatusBadge } from './CandidateStatusBadge'

export interface CandidateDetailDrawerProps {
  candidate: EmployerCandidate | null
  onClose: () => void
  onEvaluate?: (candidate: EmployerCandidate) => void
  onSchedule?: (candidate: EmployerCandidate) => void
}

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

export function CandidateDetailDrawer({
  candidate,
  onClose,
  onEvaluate,
  onSchedule,
}: CandidateDetailDrawerProps) {
  if (!candidate) return null

  return (
    <Drawer
      open={Boolean(candidate)}
      onClose={onClose}
      title={candidate.applicantName}
      description={`${candidate.job.title} · Applied ${formatDate(candidate.submittedAt)}`}
      width="max-w-xl"
    >
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/20 text-base font-bold text-accent-strong">
            {candidate.applicantName
              .split(' ')
              .map((name) => name[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CandidateStatusBadge status={candidate.status} />
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Applied {formatDate(candidate.submittedAt)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-hairline bg-surface-2 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Briefcase className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-ink-muted">Applied Position</p>
                <p className="text-sm font-semibold text-ink">{candidate.job.title}</p>
              </div>
            </div>
            <Link
              href={`/jobs/${candidate.job.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center gap-1 text-xs font-medium text-accent-strong hover:underline ${focusRing}`}
            >
              <span>View Job</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Applicant Contact Details
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-lg border border-hairline bg-surface-1 p-3 text-xs text-ink">
              <Mail className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <a
                href={`mailto:${candidate.applicantEmail}`}
                className={`truncate font-medium hover:underline ${focusRing}`}
              >
                {candidate.applicantEmail}
              </a>
            </div>

            {candidate.applicantPhone && (
              <div className="flex items-center gap-2 rounded-lg border border-hairline bg-surface-1 p-3 text-xs text-ink">
                <Phone className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <a href={`tel:${candidate.applicantPhone}`} className={`font-medium hover:underline ${focusRing}`}>
                  {candidate.applicantPhone}
                </a>
              </div>
            )}

            {safeExternalHref(candidate.portfolioUrl) && (
              <div className="col-span-full flex items-center gap-2 rounded-lg border border-hairline bg-surface-1 p-3 text-xs text-ink">
                <ExternalLink className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <span className="text-ink-muted">Portfolio:</span>
                <a
                  href={safeExternalHref(candidate.portfolioUrl) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`truncate font-medium text-accent-strong hover:underline ${focusRing}`}
                >
                  {candidate.portfolioUrl}
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Resume & Attachments
          </h3>
          {candidate.resumePath || candidate.resumeFileName ? (
            <div className="flex items-center justify-between rounded-xl border border-hairline bg-surface-1 p-4 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-ink">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">
                    {candidate.resumeFileName || 'Candidate_Resume.pdf'}
                  </p>
                  <p className="text-xs text-ink-muted">Uploaded candidate CV document</p>
                </div>
              </div>
              <a
                href={`/api/employer-portal/candidates/${candidate.id}/resume`}
                download
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md bg-ink px-3 text-xs font-medium text-canvas transition-colors hover:bg-ink/90 ${focusRing}`}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            </div>
          ) : (
            <p className="text-xs italic text-ink-muted">
              No external document attached to this application.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Cover Letter & Motivation
          </h3>
          <div className="rounded-xl border border-hairline bg-surface-1 p-4 shadow-xs">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
              {candidate.coverLetter}
            </p>
          </div>
        </div>

        {(onEvaluate || onSchedule) && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {onSchedule && (
              <Button variant="secondary" onClick={() => onSchedule(candidate)}>
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                Schedule interview
              </Button>
            )}
            {onEvaluate && (
              <Button variant="accent" onClick={() => onEvaluate(candidate)}>
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                Scorecard
              </Button>
            )}
          </div>
        )}

        <p className="border-t border-hairline pt-4 text-xs text-ink-muted">
          Read-only candidate preview for verified employers
        </p>
      </div>
    </Drawer>
  )
}
