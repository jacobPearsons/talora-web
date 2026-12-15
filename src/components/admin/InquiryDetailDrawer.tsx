'use client'

import { useState } from 'react'
import {
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  Phone,
  User,
} from 'lucide-react'
import { Alert, Button, Drawer, Textarea, focusRing } from '@/components/ui'
import { safeExternalHref } from '@/lib/images'
import { updateInquiry } from '@/features/admin/api'
import type { AdminEmployer, EmployerInquiry } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'
import { useToast } from '@/lib/toast-provider'
import { ConvertToEmployerModal } from './ConvertToEmployerModal'

export interface InquiryDetailDrawerProps {
  isOpen?: boolean
  inquiry: EmployerInquiry | null
  onClose: () => void
  onUpdated?: (updatedInquiry: EmployerInquiry) => void
  onConverted?: (employer: AdminEmployer) => void
}

function useSafeToast() {
  try {
    return useToast()
  } catch {
    return { showToast: () => {} }
  }
}

export function InquiryDetailDrawer({
  isOpen = true,
  inquiry,
  onClose,
  onUpdated,
  onConverted,
}: InquiryDetailDrawerProps) {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)
  const { showToast } = useSafeToast()

  const [notes, setNotes] = useState(() => inquiry?.notes ?? '')
  const [isSavingNotes, setIsSavingNotes] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notesError, setNotesError] = useState<string | null>(null)
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false)

  const [prevInquiryId, setPrevInquiryId] = useState(inquiry?.id)
  if (inquiry && inquiry.id !== prevInquiryId) {
    setPrevInquiryId(inquiry.id)
    setNotes(inquiry.notes ?? '')
    setError(null)
    setNotesError(null)
  }

  async function handleStatusTransition(newStatus: 'CONTACTED' | 'QUALIFIED' | 'DECLINED') {
    if (!inquiry || !canMutate || isUpdatingStatus) return
    setIsUpdatingStatus(true)
    setError(null)
    try {
      const updated = await updateInquiry(inquiry.id, { status: newStatus })
      showToast('success', `Inquiry status changed to ${newStatus}.`)
      onUpdated?.(updated)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update inquiry status'
      setError(message)
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  async function handleSaveNotes() {
    if (!inquiry || !canMutate || isSavingNotes) return
    setIsSavingNotes(true)
    setError(null)
    setNotesError(null)
    try {
      const updated = await updateInquiry(inquiry.id, { notes })
      showToast('success', 'Internal staff notes saved.')
      onUpdated?.(updated)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save notes'
      setNotesError(message)
    } finally {
      setIsSavingNotes(false)
    }
  }

  if (!isOpen || !inquiry) return null

  const rawWebsiteUrl = inquiry.website
    ? /^https?:\/\//i.test(inquiry.website)
      ? inquiry.website
      : `https://${inquiry.website}`
    : null
  const websiteUrl = safeExternalHref(rawWebsiteUrl)

  const formattedDate = (() => {
    try {
      return new Date(inquiry.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return inquiry.createdAt
    }
  })()

  return (
    <>
      <Drawer
        open
        onClose={onClose}
        active={!isConvertModalOpen}
        title={`Inquiry details for ${inquiry.companyName}`}
        description={`Inquiry details and triage controls for ${inquiry.companyName}.`}
        width="max-w-xl"
      >
        <div className="space-y-6">
          {error && (
            <Alert variant="error" title="Action Failed">
              {error}
            </Alert>
          )}

          {!canMutate && (
            <Alert variant="warning" title="Read-Only Mode">
              You have viewer access only. Contact an administrator to update inquiries or convert them into employers.
            </Alert>
          )}

          <div className="rounded-lg border border-hairline bg-surface-2/40 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Triage Actions
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {inquiry.status === 'NEW' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleStatusTransition('CONTACTED')}
                  disabled={!canMutate || isUpdatingStatus}
                >
                  Mark Contacted
                </Button>
              )}
              {inquiry.status === 'CONTACTED' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleStatusTransition('QUALIFIED')}
                  disabled={!canMutate || isUpdatingStatus}
                >
                  Mark Qualified
                </Button>
              )}
              {inquiry.status !== 'DECLINED' && inquiry.status !== 'CONVERTED' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleStatusTransition('DECLINED')}
                  disabled={!canMutate || isUpdatingStatus}
                  className="text-error hover:bg-error/10 hover:text-error"
                >
                  Decline
                </Button>
              )}
              {inquiry.status !== 'CONVERTED' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsConvertModalOpen(true)}
                  disabled={!canMutate || isUpdatingStatus}
                >
                  Convert to Employer
                </Button>
              )}
            </div>
          </div>

          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Contact Details
            </h3>
            <div className="space-y-2 rounded-lg border border-hairline bg-surface-1 p-4 text-sm">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <span className="font-medium text-ink">{inquiry.contactName}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <a
                  href={`mailto:${inquiry.contactEmail}`}
                  className={`inline-flex min-h-11 items-center text-accent-strong hover:underline ${focusRing}`}
                >
                  {inquiry.contactEmail}
                </a>
              </div>
              {inquiry.contactPhone ? (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                  <span className="text-ink">{inquiry.contactPhone}</span>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-ink-muted">
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>No phone number provided</span>
                </div>
              )}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Hiring Need
            </h3>
            <div className="space-y-3 rounded-lg border border-hairline bg-surface-1 p-4 text-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <span className="text-xs text-ink-muted">Role Title</span>
                  <p className="font-medium text-ink">{inquiry.roleTitle || '—'}</p>
                </div>
                <div>
                  <span className="text-xs text-ink-muted">Headcount</span>
                  <p className="font-medium text-ink">
                    {inquiry.headcount != null ? inquiry.headcount : '—'}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-ink-muted">Location</span>
                  <p className="font-medium text-ink">{inquiry.location || '—'}</p>
                </div>
              </div>

              <div className="border-t border-hairline pt-3">
                <span className="text-xs font-medium text-ink-muted">Full Description</span>
                <p className="mt-1.5 whitespace-pre-wrap rounded-md bg-surface-2/50 p-3 text-sm leading-relaxed text-ink">
                  {inquiry.hiringNeed}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Internal Staff Notes
            </h3>
            <div className="space-y-3 rounded-lg border border-hairline bg-surface-1 p-4">
              <Textarea
                label="Internal Staff Notes"
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value)
                  setNotesError(null)
                }}
                disabled={!canMutate || isSavingNotes}
                placeholder="Record vetting progress, interview schedule, or communication notes..."
                rows={4}
                error={notesError ?? undefined}
              />
              <div className="flex justify-end">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleSaveNotes}
                  disabled={!canMutate || isSavingNotes || notes === (inquiry.notes ?? '')}
                  aria-busy={isSavingNotes}
                >
                  {isSavingNotes ? (
                    <>
                      <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Saving...
                    </>
                  ) : (
                    'Save Notes'
                  )}
                </Button>
              </div>
            </div>
          </section>

          <p className="border-t border-hairline pt-4 text-xs text-ink-muted">
            Submitted {formattedDate}
            {websiteUrl && (
              <>
                {' · '}
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 text-accent-strong hover:underline ${focusRing}`}
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{inquiry.website}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </>
            )}
          </p>
        </div>
      </Drawer>

      <ConvertToEmployerModal
        isOpen={isConvertModalOpen}
        inquiry={inquiry}
        onClose={() => setIsConvertModalOpen(false)}
        onSuccess={(employer) => {
          setIsConvertModalOpen(false)
          onConverted?.(employer)
          onUpdated?.({
            ...inquiry,
            status: 'CONVERTED',
            employerId: employer.id,
            employer: {
              id: employer.id,
              name: employer.name,
              slug: employer.slug,
              verificationStatus: employer.verificationStatus,
            },
          })
        }}
      />
    </>
  )
}
