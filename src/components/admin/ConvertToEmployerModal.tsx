'use client'

import { useEffect, useMemo, useState } from 'react'
import { Alert, Button, Dialog } from '@/components/ui'
import { convertInquiryToEmployer, fetchAdminEmployers } from '@/features/admin/api'
import type { AdminEmployer, EmployerInquiry } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'
import { useToast } from '@/lib/toast-provider'

export interface ConvertToEmployerModalProps {
  isOpen?: boolean
  inquiry: EmployerInquiry | null
  existingEmployers?: AdminEmployer[]
  onClose: () => void
  onSuccess?: (employer: AdminEmployer) => void
}

function useSafeToast() {
  try {
    return useToast()
  } catch {
    return { showToast: () => {} }
  }
}

function extractDomain(urlOrDomain?: string | null): string {
  if (!urlOrDomain) return ''
  try {
    const normalized = urlOrDomain.startsWith('http://') || urlOrDomain.startsWith('https://')
      ? urlOrDomain
      : `https://${urlOrDomain}`
    const parsed = new URL(normalized)
    return parsed.hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return urlOrDomain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].toLowerCase()
  }
}

function generateSlug(name: string, existingSlugs: string[] = []): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'employer'
  if (!existingSlugs.includes(base)) return base
  let suffix = 2
  while (existingSlugs.includes(`${base}-${suffix}`)) {
    suffix++
  }
  return `${base}-${suffix}`
}

export function ConvertToEmployerModal({
  isOpen = true,
  inquiry,
  existingEmployers: propEmployers,
  onClose,
  onSuccess,
}: ConvertToEmployerModalProps) {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)
  const { showToast } = useSafeToast()

  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fetchedEmployers, setFetchedEmployers] = useState<AdminEmployer[]>([])

  useEffect(() => {
    if (!isOpen || !inquiry || propEmployers) return
    let active = true
    if (typeof fetchAdminEmployers === 'function') {
      fetchAdminEmployers()
        .then((data) => {
          if (active && Array.isArray(data) && data.length > 0) {
            setFetchedEmployers(data)
          }
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
  }, [isOpen, inquiry, propEmployers])

  const employers = propEmployers || fetchedEmployers

  const duplicateEmployer = useMemo(() => {
    if (!inquiry || !employers.length) return null
    const inqDomain = extractDomain(inquiry.website)
    const inqName = inquiry.companyName.trim().toLowerCase()

    return (
      employers.find((emp) => {
        const empDomain = extractDomain(emp.website)
        const domainMatch = inqDomain && empDomain && inqDomain === empDomain
        const nameMatch = emp.name.trim().toLowerCase() === inqName
        return domainMatch || nameMatch
      }) || null
    )
  }, [inquiry, employers])

  const suggestedSlug = useMemo(() => {
    if (!inquiry) return ''
    const existingSlugs = employers.map((emp) => emp.slug).filter(Boolean) as string[]
    return generateSlug(inquiry.companyName, existingSlugs)
  }, [inquiry, employers])

  async function handleConvert() {
    if (!inquiry || !canMutate || isPending) return
    setIsPending(true)
    setError(null)
    try {
      const employer = await convertInquiryToEmployer(inquiry.id)
      showToast('success', `${inquiry.companyName} converted to employer CRM.`)
      onSuccess?.(employer)
      onClose()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to convert inquiry to employer'
      setError(message)
    } finally {
      setIsPending(false)
    }
  }

  if (!isOpen || !inquiry) return null

  return (
    <Dialog
      open
      onClose={onClose}
      title="Convert Inquiry to Employer"
      description="Confirm conversion of this inquiry into a verified employer record in the Talora CRM."
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleConvert}
            disabled={!canMutate || isPending}
            aria-busy={isPending}
            loading={isPending}
          >
            {isPending ? 'Converting...' : 'Convert to Employer'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {error && (
          <Alert variant="error" title="Conversion Failed">
            {error}
          </Alert>
        )}

        {!canMutate && (
          <Alert variant="warning" title="Read-Only Permission">
            You are signed in as a viewer. Only Administrators and Editors can convert inquiries.
          </Alert>
        )}

        {duplicateEmployer && (
          <Alert variant="warning" title="Potential Duplicate Employer Detected">
            <div className="space-y-1 text-xs">
              <p>
                An existing employer <strong className="font-semibold text-ink">{duplicateEmployer.name}</strong>{' '}
                {duplicateEmployer.website && `(${extractDomain(duplicateEmployer.website)}) `}
                is already registered with status{' '}
                <span className="font-semibold text-ink">{duplicateEmployer.verificationStatus}</span>.
              </p>
              <p className="text-ink-muted">
                Converting this inquiry will create a secondary record with slug collision avoidance.
              </p>
            </div>
          </Alert>
        )}

        <div className="space-y-2.5 rounded-lg border border-hairline bg-surface-2/40 p-4 text-sm">
          <div className="flex justify-between gap-4">
            <span className="font-medium text-ink-muted">Company:</span>
            <span className="text-right font-semibold text-ink">{inquiry.companyName}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="font-medium text-ink-muted">Assigned Slug:</span>
            <span className="text-right font-mono text-xs font-semibold text-accent-strong">
              {suggestedSlug}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="font-medium text-ink-muted">Contact Name:</span>
            <span className="text-right text-ink">{inquiry.contactName}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="font-medium text-ink-muted">Contact Email:</span>
            <span className="text-right text-ink">{inquiry.contactEmail}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="font-medium text-ink-muted">Website:</span>
            <span className="text-right text-ink">{inquiry.website || '—'}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="font-medium text-ink-muted">Location:</span>
            <span className="text-right text-ink">{inquiry.location || '—'}</span>
          </div>
        </div>

        <p className="text-xs text-ink-muted">
          This will create a new CRM employer with a status of LEAD, link this inquiry to the profile, and mark this inquiry as CONVERTED.
        </p>
      </div>
    </Dialog>
  )
}
