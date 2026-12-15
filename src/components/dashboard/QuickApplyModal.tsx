'use client'

import { useState } from 'react'
import { Check, FileText, X } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { Alert, Button, Textarea } from '@/components/ui'
import { submitApplication } from '@/features/applications/api'
import { useAuth } from '@/lib/auth-provider'

export interface QuickApplyModalProps {
  job: {
    id: string
    title: string
    slug: string
    employer?: { name: string; logoUrl?: string | null } | null
    location?: string | null
    remoteType?: string | null
    salaryMin?: number | null
    salaryMax?: number | null
    currency?: string | null
  } | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function QuickApplyModal({
  job,
  isOpen,
  onClose,
  onSuccess,
}: QuickApplyModalProps) {
  const { user } = useAuth()
  const [note, setNote] = useState(
    'I am excited to apply for this position and look forward to discussing how my experience aligns with your team.',
  )
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const applyMutation = useMutation({
    mutationFn: async () => {
      if (!job) throw new Error('No job selected')
      return submitApplication(job.slug, {
        applicantName: user?.name || 'Applicant',
        applicantEmail: user?.email || '',
        coverLetter: note.trim() || 'Excited to apply for this role and discuss how my skills align.',
        resumeFileName: user?.resumeFileName || undefined,
        resumePath: user?.resumePath || undefined,
      })
    },
    onSuccess: () => {
      setErrorMsg(null)
      onSuccess()
      onClose()
    },
    onError: (err: Error) => {
      setErrorMsg(err.message || 'Failed to submit application. Please try again.')
    },
  })

  if (!isOpen || !job) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-apply-title"
    >
      <div
        className="relative w-full max-w-lg rounded-xl border border-hairline bg-surface-1 p-6 shadow-xl transition-[opacity,transform] duration-200 motion-reduce:transition-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="quick-apply-title" className="text-lg font-semibold text-ink">
              Quick Apply
            </h3>
            <p className="mt-1 text-sm font-medium text-accent-strong">
              {job.title}
            </p>
            {job.employer && (
              <p className="text-xs text-ink-muted">
                {job.employer.name} {job.location && `· ${job.location}`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4">
            <Alert variant="error" title="Submission failed">
              {errorMsg}
            </Alert>
          </div>
        )}

        <div className="mt-5 space-y-4">
          {/* Preloaded Seeker Resume */}
          <div className="rounded-lg border border-hairline bg-surface-2 p-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Attached Resume
              </span>
              {user?.resumeFileName && (
                <span className="flex items-center gap-1 text-xs font-medium text-trust">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Profile default
                </span>
              )}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <FileText className="h-4 w-4 text-accent-strong shrink-0" aria-hidden="true" />
              <span className="font-medium text-ink truncate">
                {user?.resumeFileName ?? 'No resume uploaded yet (profile default recommended)'}
              </span>
            </div>
          </div>

          {/* Quick Note */}
          <div>
            <Textarea
              label="Introductory Note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Add a brief note to accompany your application..."
            />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-hairline pt-4">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={applyMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={applyMutation.isPending}
            onClick={() => applyMutation.mutate()}
          >
            {applyMutation.isPending ? 'Submitting...' : 'Submit Application'}
          </Button>
        </div>
      </div>
    </div>
  )
}
