'use client'

import { useState } from 'react'
import {
  AlertCircle,
  Building,
  CheckCircle2,
  Globe,
  Loader2,
  PhoneCall,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import { Alert, Badge, Button } from '@/components/ui'
import { verifyAdminEmployer } from '@/features/admin/api'
import type { AdminEmployer, VerificationChecklist as VerificationChecklistType } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'
import { useToast } from '@/lib/toast-provider'
import { DeclineEmployerModal } from './DeclineEmployerModal'

export interface VerificationChecklistProps {
  employer: AdminEmployer
  onVerified?: (employer?: AdminEmployer) => void
  onUpdated?: (employer: AdminEmployer) => void
}

function useSafeToast() {
  try {
    return useToast()
  } catch {
    return { showToast: () => {} }
  }
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

const CHECKLIST_ITEMS = [
  {
    key: 'registrationChecked' as const,
    label: 'Business Registration',
    description: 'Entity verified with registrar/official company registry.',
    icon: Building,
  },
  {
    key: 'domainVerified' as const,
    label: 'Domain Ownership',
    description: 'Contact email matches authentic company domain.',
    icon: Globe,
  },
  {
    key: 'referencesChecked' as const,
    label: 'Reference Check',
    description: 'Reference from industry contact or past employee confirmed.',
    icon: UserCheck,
  },
  {
    key: 'interviewCompleted' as const,
    label: 'Intro Call',
    description: '15-minute video interview conducted with hiring manager.',
    icon: PhoneCall,
  },
]

export function VerificationChecklist({
  employer,
  onVerified,
  onUpdated,
}: VerificationChecklistProps) {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)
  const { showToast } = useSafeToast()

  const isAlreadyVerified = employer.verificationStatus === 'VERIFIED'
  const isDeclined = employer.verificationStatus === 'DECLINED'

  const [checklist, setChecklist] = useState<VerificationChecklistType>({
    registrationChecked: Boolean(employer.verificationChecklist?.registrationChecked),
    domainVerified: Boolean(employer.verificationChecklist?.domainVerified),
    referencesChecked: Boolean(employer.verificationChecklist?.referencesChecked),
    interviewCompleted: Boolean(employer.verificationChecklist?.interviewCompleted),
  })
  const [notes, setNotes] = useState(employer.verificationChecklist?.notes || employer.verificationNotes || '')

  const [prevStatus, setPrevStatus] = useState(employer.verificationStatus)
  if (employer.verificationStatus !== prevStatus) {
    setPrevStatus(employer.verificationStatus)
    setChecklist({
      registrationChecked: isAlreadyVerified
        ? true
        : Boolean(employer.verificationChecklist?.registrationChecked),
      domainVerified: isAlreadyVerified
        ? true
        : Boolean(employer.verificationChecklist?.domainVerified),
      referencesChecked: isAlreadyVerified
        ? true
        : Boolean(employer.verificationChecklist?.referencesChecked),
      interviewCompleted: isAlreadyVerified
        ? true
        : Boolean(employer.verificationChecklist?.interviewCompleted),
    })
  }

  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showDeclineModal, setShowDeclineModal] = useState(false)

  const allPointsChecked =
    Boolean(checklist.registrationChecked) &&
    Boolean(checklist.domainVerified) &&
    Boolean(checklist.referencesChecked) &&
    Boolean(checklist.interviewCompleted)

  function handleToggle(key: keyof VerificationChecklistType) {
    if (!canMutate || isAlreadyVerified || isPending) return
    setChecklist((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  async function handleVerify() {
    if (!canMutate || isPending) return
    setIsPending(true)
    setError(null)

    try {
      const updated = await verifyAdminEmployer(employer.id, {
        ...checklist,
        notes: notes.trim() || undefined,
      })
      showToast('success', `${employer.name} is now verified!`)
      onVerified?.(updated)
      onUpdated?.(updated)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to verify employer'
      setError(message)
    } finally {
      setIsPending(false)
    }
  }

  async function handleVerifyAll() {
    if (!canMutate || isPending) return
    setIsPending(true)
    setError(null)

    const allApprovedChecklist: VerificationChecklistType = {
      registrationChecked: true,
      domainVerified: true,
      referencesChecked: true,
      interviewCompleted: true,
      notes: notes.trim() || undefined,
    }

    try {
      const updated = await verifyAdminEmployer(employer.id, allApprovedChecklist)
      setChecklist(allApprovedChecklist)
      showToast('success', `${employer.name} is now verified!`)
      onVerified?.(updated)
      onUpdated?.(updated)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to verify employer'
      setError(message)
    } finally {
      setIsPending(false)
    }
  }

  const verifierName =
    employer.verifiedBy?.name ||
    employer.verifiedBy?.email ||
    employer.verificationChecklist?.verifiedBy ||
    'Talora Staff'

  return (
    <div className="rounded-xl border border-hairline bg-surface-1 p-6 shadow-xs">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-hairline pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-lg font-semibold text-ink">
              4-Point Verification Pipeline
            </h3>
            {isAlreadyVerified ? (
              <Badge variant="trust" className="font-medium">
                Verified
              </Badge>
            ) : isDeclined ? (
              <Badge variant="error" className="font-medium">
                Declined
              </Badge>
            ) : (
              <Badge variant="warning" className="font-medium">
                Pending Verification
              </Badge>
            )}
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Talora guarantees vetted employers through rigorous business, domain, reference, and video call checks.
          </p>
        </div>

        {!canMutate && (
          <span className="text-xs text-ink-muted italic">
            Read-only mode (Viewer)
          </span>
        )}
      </div>

      {error && (
        <div className="mt-4">
          <Alert variant="error" title="Verification error">
            {error}
          </Alert>
        </div>
      )}

      {isAlreadyVerified && (
        <div className="mt-4 rounded-lg border border-trust/30 bg-trust/10 p-4 text-sm text-ink">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-trust shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold text-trust">
                Employer Fully Verified
              </p>
              <p className="text-xs text-ink-muted">
                Verified on <span className="font-medium text-ink">{formatDate(employer.verifiedAt)}</span> by{' '}
                <span className="font-medium text-ink">{verifierName}</span>.
              </p>
              {(employer.verificationChecklist?.notes || employer.verificationNotes) && (
                <p className="mt-2 text-xs text-ink-muted border-t border-hairline/60 pt-2">
                  <span className="font-semibold text-ink">Audit Notes: </span>
                  {employer.verificationChecklist?.notes || employer.verificationNotes}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {isDeclined && employer.verificationNotes && (
        <div className="mt-4 rounded-lg border border-error/30 bg-error/10 p-4 text-sm text-ink">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-error">Employer Declined</p>
              <p className="mt-1 text-xs text-ink-muted">
                Reason: {employer.verificationNotes}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Checklist items */}
      <div className="mt-5 space-y-3">
        {CHECKLIST_ITEMS.map((item) => {
          const isChecked = Boolean(checklist[item.key])
          const Icon = item.icon
          const inputId = `checklist-${item.key}`

          return (
            <div
              key={item.key}
              className={`flex items-start gap-3.5 rounded-lg border p-3.5 transition-colors ${
                isChecked
                  ? 'border-trust/30 bg-trust/5'
                  : 'border-hairline bg-surface-2/40 hover:bg-surface-2'
              }`}
            >
              <div className="flex h-5 items-center">
                <input
                  id={inputId}
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleToggle(item.key)}
                  disabled={!canMutate || isAlreadyVerified || isPending}
                  className="h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong focus:ring-offset-canvas disabled:cursor-not-allowed"
                />
              </div>

              <div className="flex-1">
                <label
                  htmlFor={inputId}
                  className={`text-sm font-medium select-none ${
                    isChecked ? 'text-ink font-semibold' : 'text-ink'
                  } ${!canMutate || isAlreadyVerified || isPending ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 ${isChecked ? 'text-trust' : 'text-ink-muted'}`} aria-hidden="true" />
                    <span>{item.label}</span>
                    {isChecked && (
                      <CheckCircle2 className="h-4 w-4 text-trust" aria-hidden="true" />
                    )}
                  </div>
                </label>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {item.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Decision Justification & Audit Notes */}
      {!isAlreadyVerified && (
        <div className="mt-5 rounded-lg border border-hairline bg-surface-2/40 p-3.5">
          <label
            htmlFor="verification-notes"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Decision Justification & Audit Notes
          </label>
          <textarea
            id="verification-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={!canMutate || isPending}
            placeholder="Record reviewer notes, certificate numbers, or interview highlights..."
            className="mt-1.5 w-full rounded-md border border-hairline bg-surface-1 px-3 py-2 text-xs text-ink placeholder:text-ink-muted/50 focus:border-accent-strong focus:outline-none focus:ring-1 focus:ring-accent-strong disabled:cursor-not-allowed"
          />
        </div>
      )}

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
        <div>
          {!isAlreadyVerified && !allPointsChecked && (
            <p className="text-xs text-ink-muted">
              Confirm all 4 checklist points above or use the quick approval action.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setShowDeclineModal(true)}
            disabled={!canMutate || isPending}
            className="text-error hover:bg-error/10 hover:text-error"
          >
            Decline Employer
          </Button>

          {!isAlreadyVerified && (
            <>
              <Button
                type="button"
                variant="secondary"
                onClick={handleVerifyAll}
                disabled={!canMutate || isPending}
                aria-busy={isPending}
              >
                Verify All 4 Criteria & Approve
              </Button>

              <Button
                type="button"
                variant="primary"
                onClick={handleVerify}
                disabled={!canMutate || !allPointsChecked || isPending}
                aria-busy={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                    Verifying...
                  </>
                ) : (
                  'Verify Employer'
                )}
              </Button>
            </>
          )}
        </div>
      </div>

      {showDeclineModal && (
        <DeclineEmployerModal
          isOpen={showDeclineModal}
          employer={employer}
          onClose={() => setShowDeclineModal(false)}
          onSuccess={(updated) => {
            onUpdated?.(updated)
            onVerified?.(updated)
          }}
        />
      )}
    </div>
  )
}
