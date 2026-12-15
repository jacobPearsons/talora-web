'use client'

import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  RefreshCw,
  Search,
  Shield,
  UserCheck,
} from 'lucide-react'
import { Alert, Badge, Button, Card, EmptyState, Skeleton, focusRing } from '@/components/ui'
import { UserRoleModal } from '@/components/admin/UserRoleModal'
import { fetchAdminUsers } from '@/features/admin/api'
import type { AdminRole, AdminUser } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canManageUsers } from '@/lib/permissions'

type RoleFilter = 'ALL' | AdminRole

const ROLE_FILTERS: { label: string; value: RoleFilter }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Staff (Admin)', value: 'ADMIN' },
  { label: 'Staff (Editor)', value: 'EDITOR' },
  { label: 'Staff (Viewer)', value: 'VIEWER' },
  { label: 'Seekers', value: 'SEEKER' },
]

function getUserRoleBadge(role: AdminRole) {
  switch (role) {
    case 'ADMIN':
      return <Badge variant="accent">Administrator</Badge>
    case 'EDITOR':
      return <Badge variant="trust">Editor</Badge>
    case 'VIEWER':
      return <Badge variant="warning">Viewer</Badge>
    case 'SEEKER':
    default:
      return <Badge variant="neutral">Seeker</Badge>
  }
}

export default function AdminUsersPage() {
  const { user: currentStaff } = useAuth()
  const isAdmin = canManageUsers(currentStaff?.role)

  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)

  const {
    data: users = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: fetchAdminUsers,
  })

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter
      if (!matchesRole) return false
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase().trim()
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    })
  }, [users, roleFilter, searchQuery])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">User Management</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage member accounts, promote operations staff, and control administrative roles.
          </p>
        </div>

        {!isAdmin && (
          <div className="rounded-lg border border-hairline bg-surface-2/60 px-3 py-1.5 text-xs text-ink-muted flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
            <span>Role changes require Administrator role</span>
          </div>
        )}
      </div>

      {/* Filter and Search */}
      <Card className="p-4 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div role="group" aria-label="Role filter" className="flex flex-wrap gap-1.5">
              {ROLE_FILTERS.map((filter) => {
                const active = roleFilter === filter.value
                return (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRoleFilter(filter.value)}
                    className={`inline-flex min-h-11 items-center rounded-pill px-3 py-1.5 text-xs font-medium transition-colors ${focusRing} ${
                      active
                        ? 'bg-accent-strong text-canvas'
                        : 'bg-surface-2 text-ink-muted hover:bg-surface-2/80 hover:text-ink'
                    }`}
                  >
                    {filter.label}
                  </button>
                )
              })}
            </div>
            <p aria-live="polite" className="text-xs text-ink-muted">
              {filteredUsers.length} user{filteredUsers.length === 1 ? '' : 's'} shown
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search by name or email..."
              aria-label="Search users"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-hairline bg-surface-1 py-1.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            />
          </div>
        </div>
      </Card>

      {/* Table Content */}
      {isLoading ? (
        <Card className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </Card>
      ) : isError ? (
        <Alert variant="error" title="Failed to load users">
          <div className="mt-2 flex items-center justify-between">
            <p className="text-sm">
              {error instanceof Error ? error.message : 'An unexpected error occurred.'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        </Alert>
      ) : filteredUsers.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={<UserCheck className="h-10 w-10 text-ink-muted" />}
            title={searchQuery ? 'No matching users' : 'No users found'}
            description={
              searchQuery
                ? `No users matched "${searchQuery}".`
                : 'There are currently no users registered in this tier.'
            }
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-ink">
              <thead className="border-b border-hairline bg-surface-2 text-xs font-semibold text-ink-muted">
                <tr>
                  <th scope="col" className="px-5 py-3">Member</th>
                  <th scope="col" className="px-5 py-3">Email</th>
                  <th scope="col" className="px-5 py-3">Role</th>
                  <th scope="col" className="px-5 py-3">Joined Date</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-surface-2/40 transition-colors">
                    <td className="px-5 py-4 font-medium text-ink">
                      {u.name}
                    </td>
                    <td className="px-5 py-4 text-ink-muted">
                      <a href={`mailto:${u.email}`} className="hover:text-ink hover:underline">
                        {u.email}
                      </a>
                    </td>
                    <td className="px-5 py-4">
                      {getUserRoleBadge(u.role)}
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-muted">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {isAdmin ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedUser(u)}
                        >
                          Change Role
                        </Button>
                      ) : (
                        <span className="text-xs text-ink-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Role Change Modal */}
      {selectedUser && (
        <UserRoleModal
          user={selectedUser}
          isOpen={Boolean(selectedUser)}
          onClose={() => setSelectedUser(null)}
          onSuccess={() => refetch()}
        />
      )}
    </div>
  )
}
