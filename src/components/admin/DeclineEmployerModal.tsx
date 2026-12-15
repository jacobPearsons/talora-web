'use client'

import { useState, type FormEvent } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Alert, Button, Dialog, Textarea } from '@/components/ui'
import { declineAdminEmployer } from '@/features/admin/api'
import type { AdminEmployer } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'
import { useToast } from '@/lib/toast-provider'

export interface DeclineEmployerModalProps {
  isOpen?: boolean
  employer: AdminEmployer | null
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

const FORM_ID = 'decline-employer-form'

export function DeclineEmployerModal({
  isOpen = true,
  employer,
  onClose,
  onSuccess,
}: DeclineEmployerModalProps) {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)
  const { showToast } = useSafeToast()

  const [reason, setReason] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const [prevEmployerId, setPrevEmployerId] = useState(employer?.id)
  if (employer && employer.id !== prevEmployerId) {
    setPrevEmployerId(employer.id)
    setReason('')
    setValidationError(null)
    setServerError(null)
  }

  async function handleDecline(e: FormEvent) {
    e.preventDefault()
    if (!employer || !canMutate || isPending) return

    const trimmed = reason.trim()
    if (!trimmed) {
      setValidationError('Please provide a reason for declining this employer.')
      return
    }

    setIsPending(true)
    setServerError(null)

    try {
      const updated = await declineAdminEmployer(employer.id, trimmed)
      showToast('success', `${employer.name} was marked as declined.`)
      onSuccess?.(updated)
      onClose()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to decline employer'
      setServerError(message)
    } finally {
      setIsPending(false)
    }
  }

  if (!isOpen || !employer) return null

  return (
    <Dialog
      open
      onClose={onClose}
      title="Decline Employer"
      description={`Decline verification for ${employer.name}.`}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="primary"
            disabled={!canMutate || isPending}
            aria-busy={isPending}
            loading={isPending}
            className="bg-error text-white hover:bg-error/90"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            {isPending ? 'Declining...' : 'Decline Employer'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {serverError && (
          <Alert variant="error" title="Action Failed">
            {serverError}
          </Alert>
        )}

        {!canMutate && (
          <Alert variant="warning" title="Read-Only Permission">
            You are signed in as a viewer. Only Administrators and Editors can decline employers.
          </Alert>
        )}

        <form id={FORM_ID} onSubmit={handleDecline} className="space-y-4">
          <Textarea
            label="Reason for Declining"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value)
              if (validationError) setValidationError(null)
            }}
            placeholder="Explain why this employer does not meet Talora verification standards..."
            rows={4}
            error={validationError ?? undefined}
            disabled={!canMutate || isPending}
            required
          />

          <p className="text-xs text-ink-muted">
            Declining marks the employer status as DECLINED and stores the audit reason. It prevents job publishing under this account.
          </p>
        </form>
      </div>
    </Dialog>
  )
}
