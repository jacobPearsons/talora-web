'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import {
  Building2,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react'
import { Alert, Badge, Button, Card, EmptyState, Skeleton, focusRing } from '@/components/ui'
import { EmployerFormModal } from '@/components/admin/EmployerFormModal'
import { fetchAdminEmployers } from '@/features/admin/api'
import type { EmployerVerificationStatus } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'

type StatusFilter = 'ALL' | EmployerVerificationStatus

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Lead', value: 'LEAD' },
  { label: 'Contacted', value: 'CONTACTED' },
  { label: 'Vetting', value: 'VETTING' },
  { label: 'Verified', value: 'VERIFIED' },
  { label: 'Declined', value: 'DECLINED' },
]

function getStatusBadge(status: EmployerVerificationStatus) {
  switch (status) {
    case 'VERIFIED':
      return <Badge variant="trust">Verified</Badge>
    case 'DECLINED':
      return <Badge variant="error">Declined</Badge>
    case 'VETTING':
      return <Badge variant="warning">Vetting</Badge>
    case 'CONTACTED':
      return <Badge variant="accent">Contacted</Badge>
    case 'LEAD':
    default:
      return <Badge variant="neutral">Lead</Badge>
  }
}

export default function AdminEmployersPage() {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const {
    data: employers = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'employers', statusFilter],
    queryFn: () =>
      fetchAdminEmployers(
        statusFilter === 'ALL' ? undefined : { status: statusFilter },
      ),
  })

  const filteredEmployers = useMemo(() => {
    if (!searchQuery.trim()) return employers
    const q = searchQuery.toLowerCase().trim()
    return employers.filter(
      (emp) =>
        emp.name.toLowerCase().includes(q) ||
        (emp.website && emp.website.toLowerCase().includes(q)) ||
        emp.contactName.toLowerCase().includes(q) ||
        emp.contactEmail.toLowerCase().includes(q),
    )
  }, [employers, searchQuery])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Employer CRM</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage company relationships, 4-point verification workflows, and published jobs.
          </p>
        </div>

        {canMutate && (
          <Button onClick={() => setIsAddModalOpen(true)} className="self-start sm:self-auto">
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            Add Employer
          </Button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div role="group" aria-label="Employer status filter" className="flex flex-wrap gap-1.5">
              {STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter.value
                return (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(filter.value)}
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
              {filteredEmployers.length} employer{filteredEmployers.length === 1 ? '' : 's'} shown
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search employers..."
              aria-label="Search employers"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-hairline bg-surface-1 py-1.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            />
          </div>
        </div>
      </Card>

      {/* Content Area */}
      {isLoading ? (
        <Card className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </Card>
      ) : isError ? (
        <Alert variant="error" title="Failed to load employers">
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
      ) : filteredEmployers.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={<Building2 className="h-10 w-10 text-ink-muted" />}
            title={searchQuery ? 'No matching employers' : 'No employers found'}
            description={
              searchQuery
                ? `No employers matched "${searchQuery}". Try clearing your search query.`
                : statusFilter !== 'ALL'
                  ? `There are currently no employers with "${statusFilter}" status.`
                  : 'Get started by adding an employer or converting an inquiry.'
            }
            action={
              canMutate && !searchQuery && statusFilter === 'ALL' ? (
                <Button onClick={() => setIsAddModalOpen(true)}>
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Add First Employer
                </Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-ink">
              <thead className="border-b border-hairline bg-surface-2 text-xs font-semibold text-ink-muted">
                <tr>
                  <th scope="col" className="px-5 py-3">Company</th>
                  <th scope="col" className="px-5 py-3">Website</th>
                  <th scope="col" className="px-5 py-3">Contact</th>
                  <th scope="col" className="px-5 py-3">Status</th>
                  <th scope="col" className="px-5 py-3 text-center">Jobs</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredEmployers.map((emp) => {
                  const jobCount = emp._count?.jobs ?? emp.jobs?.length ?? 0
                  return (
                    <tr key={emp.id} className="hover:bg-surface-2/40 transition-colors">
                      <td className="px-5 py-4 font-medium text-ink">
                        <Link
                          href={`/admin/employers/${emp.id}`}
                          className="hover:text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded"
                        >
                          {emp.name}
                        </Link>
                        {emp.location && (
                          <p className="mt-0.5 text-xs text-ink-muted">{emp.location}</p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-ink-muted">
                        {emp.website ? (
                          <a
                            href={emp.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-ink hover:underline"
                          >
                            <span className="max-w-[140px] truncate sm:max-w-[200px]">
                              {emp.website.replace(/^https?:\/\//, '')}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-ink">{emp.contactName}</div>
                        <a
                          href={`mailto:${emp.contactEmail}`}
                          className="text-xs text-ink-muted hover:text-ink hover:underline"
                        >
                          {emp.contactEmail}
                        </a>
                      </td>
                      <td className="px-5 py-4">
                        {getStatusBadge(emp.verificationStatus)}
                      </td>
                      <td className="px-5 py-4 text-center font-medium text-ink">
                        {jobCount}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/employers/${emp.id}`}
                          className="inline-flex items-center text-xs font-semibold text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded"
                        >
                          View CRM Record →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Employer Modal */}
      {isAddModalOpen && (
        <EmployerFormModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => {
            setIsAddModalOpen(false)
            refetch()
          }}
        />
      )}
    </div>
  )
}
