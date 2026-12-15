'use client'

import { useState, type FormEvent } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Alert, Button, Dialog } from '@/components/ui'
import { updateAdminUserRole } from '@/features/admin/api'
import type { AdminRole, AdminUser } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canManageUsers } from '@/lib/permissions'

interface UserRoleModalProps {
  user: AdminUser | null
  isOpen: boolean
  onClose: () => void
  onSuccess?: (updated: AdminUser) => void
}

const ROLES: { label: string; value: AdminRole; description: string }[] = [
  {
    label: 'Seeker',
    value: 'SEEKER',
    description: 'Standard candidate account. Access to public jobs and seeker dashboard only.',
  },
  {
    label: 'Viewer',
    value: 'VIEWER',
    description: 'Staff member with read-only access to CRM, jobs, applications, and logs.',
  },
  {
    label: 'Editor',
    value: 'EDITOR',
    description: 'Operations editor. Can verify employers, publish jobs, and review candidates.',
  },
  {
    label: 'Administrator',
    value: 'ADMIN',
    description: 'Full administrative access including managing user roles and system settings.',
  },
]

const FORM_ID = 'user-role-form'

export function UserRoleModal({
  user,
  isOpen,
  onClose,
  onSuccess,
}: UserRoleModalProps) {
  const { user: currentStaff } = useAuth()
  const isAdmin = canManageUsers(currentStaff?.role)

  const [selectedRole, setSelectedRole] = useState<AdminRole>(() => user?.role ?? 'SEEKER')
  const [isPending, setIsPending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const [prevUserId, setPrevUserId] = useState(user?.id)
  if (user && user.id !== prevUserId) {
    setPrevUserId(user.id)
    setSelectedRole(user.role)
    setServerError(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!isAdmin || isPending || !user) return

    setIsPending(true)
    setServerError(null)

    try {
      const updated = await updateAdminUserRole(user.id, selectedRole)
      onSuccess?.(updated)
      onClose()
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Failed to update user role')
    } finally {
      setIsPending(false)
    }
  }

  if (!isOpen || !user) return null

  return (
    <Dialog
      open
      onClose={onClose}
      title="Change User Role"
      description={`Adjust permissions and access tier for ${user.name} (${user.email}).`}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="primary"
            disabled={!isAdmin || isPending || selectedRole === user.role}
            aria-busy={isPending}
            loading={isPending}
          >
            {isPending ? 'Updating Role...' : 'Save Role'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {serverError && (
          <Alert variant="error" title="Role Update Failed">
            {serverError}
          </Alert>
        )}

        <div className="flex items-start gap-2.5 rounded-lg border border-warning/40 bg-warning/10 p-3.5 text-xs text-ink">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <p className="leading-relaxed text-ink-muted">
            Changing a staff member&apos;s role immediately terminates their active refresh tokens.
            They will be required to log in again with their updated permissions.
          </p>
        </div>

        <form id={FORM_ID} onSubmit={handleSubmit}>
          <fieldset disabled={!isAdmin || isPending}>
            <legend className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Select Role
            </legend>
            <div className="mt-2 space-y-2">
              {ROLES.map((role) => {
                const selected = selectedRole === role.value
                return (
                  <label
                    key={role.value}
                    className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                      selected
                        ? 'border-accent-strong bg-accent/5'
                        : 'border-hairline bg-surface-2/40 hover:bg-surface-2'
                    } ${!isAdmin ? 'cursor-not-allowed opacity-60' : ''}`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role.value}
                      checked={selected}
                      onChange={() => setSelectedRole(role.value)}
                      className="mt-0.5 h-4 w-4 text-accent-strong focus:ring-accent-strong"
                    />
                    <span className="flex-1 text-xs">
                      <span className="text-sm font-semibold text-ink">{role.label}</span>
                      <span className="mt-0.5 block text-ink-muted">{role.description}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        </form>
      </div>
    </Dialog>
  )
}
