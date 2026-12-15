'use client'

import { useState, type FormEvent } from 'react'
import { AlertCircle } from 'lucide-react'
import { Alert, Button, Dialog, Textarea } from '@/components/ui'
import { reportForumContent } from '@/features/community/api'

export interface ReportContentModalProps {
  isOpen: boolean
  threadId?: string
  postId?: string
  title?: string
  onClose: () => void
  onSuccess: () => void
}

const REPORT_REASONS = [
  'Spam or self-promotion',
  'Inappropriate or offensive language',
  'Misleading or false information',
  'Harassment or personal attack',
  'Other violation of community guidelines',
]

const FORM_ID = 'report-content-form'

export function ReportContentModal({
  isOpen,
  threadId,
  postId,
  title = 'this content',
  onClose,
  onSuccess,
}: ReportContentModalProps) {
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0])
  const [details, setDetails] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const fullReason = details.trim()
      ? `${selectedReason}: ${details.trim()}`
      : selectedReason

    setIsSubmitting(true)
    setError(null)
    try {
      await reportForumContent({
        threadId,
        postId,
        reason: fullReason,
      })
      onSuccess()
      setDetails('')
      onClose()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to submit report.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Report Content"
      description={`Reporting “${title}” sends it to Talora staff for immediate moderation review.`}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} variant="accent" loading={isSubmitting}>
            Submit Report
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="error" className="flex items-start gap-2 text-xs">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </Alert>
        )}

        <div>
          <label
            htmlFor="report-reason"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink"
          >
            Reason
          </label>
          <select
            id="report-reason"
            value={selectedReason}
            onChange={(e) => setSelectedReason(e.target.value)}
            disabled={isSubmitting}
            className="h-11 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            {REPORT_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
        </div>

        <Textarea
          id="report-details"
          label="Additional context (optional)"
          rows={3}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Provide any relevant context for moderators..."
          disabled={isSubmitting}
        />
      </form>
    </Dialog>
  )
}
