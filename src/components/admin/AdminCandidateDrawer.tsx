'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ExternalLink,
  FileText,
  Mail,
  Phone,
} from 'lucide-react'
import { Alert, Card, Drawer, Skeleton, focusRing } from '@/components/ui'
import { safeExternalHref } from '@/lib/images'
import { StaffNotesList } from '@/components/admin/StaffNotesList'
import {
  fetchAdminApplicationById,
  updateAdminApplicationStatus,
} from '@/features/admin/api'
import type { AdminApplication, ApplicationStatus } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'

interface AdminCandidateDrawerProps {
  application: AdminApplication | null
  isOpen: boolean
  onClose: () => void
  onStatusUpdated?: (app: AdminApplication) => void
}

const STATUS_OPTIONS: { label: string; value: ApplicationStatus }[] = [
  { label: 'Received', value: 'RECEIVED' },
  { label: 'Under Review', value: 'UNDER_REVIEW' },
  { label: 'Shortlisted', value: 'SHORTLISTED' },
  { label: 'Hired', value: 'HIRED' },
  { label: 'Rejected', value: 'REJECTED' },
]

export function AdminCandidateDrawer({
  application,
  isOpen,
  onClose,
  onStatusUpdated,
}: AdminCandidateDrawerProps) {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [statusError, setStatusError] = useState<string | null>(null)

  const {
    data: detailApp,
    isLoading: isLoadingDetail,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'application', application?.id],
    queryFn: () => (application ? fetchAdminApplicationById(application.id) : null),
    enabled: Boolean(application && isOpen),
  })

  const currentApp = detailApp ?? application

  async function handleStatusChange(nextStatus: ApplicationStatus) {
    if (!canMutate || isUpdatingStatus || !currentApp) return
    setIsUpdatingStatus(true)
    setStatusError(null)

    try {
      const updated = await updateAdminApplicationStatus(currentApp.id, nextStatus)
      onStatusUpdated?.(updated)
      refetch()
    } catch (err: unknown) {
      setStatusError(err instanceof Error ? err.message : 'Failed to update status')
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  if (!isOpen || !currentApp) return null

  const resumeUrl = `/api/admin/applications/${currentApp.id}/resume`

  return (
    <Drawer
      open
      onClose={onClose}
      title={currentApp.applicantName}
      description={`${currentApp.job.title} · ${currentApp.job.employer.name}`}
      width="max-w-2xl"
    >
      <div className="space-y-6">
        {statusError && (
          <Alert variant="error" title="Status Update Failed">
            {statusError}
          </Alert>
        )}

        <Card className="bg-surface-2/40 p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Pipeline Stage
              </span>
              <p className="text-xs text-ink-muted">
                Move candidate through the curation and screening process.
              </p>
            </div>

            {canMutate ? (
              <div className="flex flex-wrap gap-1.5">
                {STATUS_OPTIONS.map((opt) => {
                  const active = currentApp.status === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleStatusChange(opt.value)}
                      disabled={isUpdatingStatus || active}
                      aria-pressed={active}
                      className={`inline-flex min-h-11 items-center rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${focusRing} ${
                        active
                          ? 'bg-accent-strong text-canvas'
                          : 'bg-surface-1 text-ink hover:bg-surface-2'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            ) : (
              <span className="text-xs italic text-ink-muted">Read-only (Viewer)</span>
            )}
          </div>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="space-y-2 p-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Contact Information
            </span>
            <div className="space-y-1.5 text-xs text-ink">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                <a
                  href={`mailto:${currentApp.applicantEmail}`}
                  className={`inline-flex min-h-11 items-center hover:text-accent-strong hover:underline ${focusRing}`}
                >
                  {currentApp.applicantEmail}
                </a>
              </div>
              {currentApp.applicantPhone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  <a
                    href={`tel:${currentApp.applicantPhone}`}
                    className={`inline-flex min-h-11 items-center hover:text-accent-strong hover:underline ${focusRing}`}
                  >
                    {currentApp.applicantPhone}
                  </a>
                </div>
              )}
              {safeExternalHref(currentApp.portfolioUrl) && (
                <div className="flex items-center gap-2">
                  <ExternalLink className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  <a
                    href={safeExternalHref(currentApp.portfolioUrl) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 min-w-0 items-center truncate hover:text-accent-strong hover:underline ${focusRing}`}
                  >
                    {currentApp.portfolioUrl}
                  </a>
                </div>
              )}
            </div>
          </Card>

          <Card className="flex flex-col justify-between p-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Candidate Resume
              </span>
              <p className="mt-1 text-xs text-ink-muted">
                {currentApp.resumeFileName || 'Resume attached to submission'}
              </p>
            </div>
            <div className="pt-3">
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-md text-xs font-semibold text-accent-strong hover:underline ${focusRing}`}
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Download / View Resume PDF ↗</span>
              </a>
            </div>
          </Card>
        </div>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Cover Note / Message
          </span>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">
            {currentApp.coverLetter || 'No cover letter included.'}
          </p>
        </Card>

        <Card className="p-5">
          {isLoadingDetail ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <StaffNotesList
              applicationId={currentApp.id}
              notes={currentApp.notes}
              onNoteAdded={() => refetch()}
            />
          )}
        </Card>
      </div>
    </Drawer>
  )
}
