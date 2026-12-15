'use client'

import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  CheckSquare,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  UserCheck,
  UserX,
} from 'lucide-react'
import { Alert, Badge, Button, Card, EmptyState, Skeleton, focusRing } from '@/components/ui'
import { AdminCandidateDrawer } from '@/components/admin/AdminCandidateDrawer'
import {
  fetchAdminApplications,
  fetchAdminJobs,
  updateAdminApplicationStatus,
} from '@/features/admin/api'
import type { AdminApplication, ApplicationStatus } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'
import { useToast } from '@/lib/toast-provider'

function useSafeToast() {
  try {
    return useToast()
  } catch {
    return { showToast: () => {} }
  }
}

type StatusFilter = 'ALL' | ApplicationStatus

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Received', value: 'RECEIVED' },
  { label: 'Under Review', value: 'UNDER_REVIEW' },
  { label: 'Shortlisted', value: 'SHORTLISTED' },
  { label: 'Hired', value: 'HIRED' },
  { label: 'Rejected', value: 'REJECTED' },
]

function getStatusBadge(status: ApplicationStatus) {
  switch (status) {
    case 'HIRED':
      return <Badge variant="trust">Hired</Badge>
    case 'SHORTLISTED':
      return <Badge variant="accent">Shortlisted</Badge>
    case 'UNDER_REVIEW':
      return <Badge variant="warning">Under Review</Badge>
    case 'REJECTED':
      return <Badge variant="error">Rejected</Badge>
    case 'RECEIVED':
    default:
      return <Badge variant="neutral">Received</Badge>
  }
}

export default function AdminApplicationsPage() {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)
  const { showToast } = useSafeToast()

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [jobFilter, setJobFilter] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedApp, setSelectedApp] = useState<AdminApplication | null>(null)

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isBatchPending, setIsBatchPending] = useState(false)
  const [batchActionModal, setBatchActionModal] = useState<{
    status: ApplicationStatus
    label: string
  } | null>(null)

  const {
    data: applications = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'applications', statusFilter, jobFilter],
    queryFn: () =>
      fetchAdminApplications({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        jobId: jobFilter === 'ALL' ? undefined : jobFilter,
      }),
  })

  const { data: jobs = [] } = useQuery({
    queryKey: ['admin', 'jobs', 'all'],
    queryFn: () => fetchAdminJobs({ limit: 100 }),
  })

  async function executeBatchAction() {
    if (!batchActionModal || !canMutate || isBatchPending) return
    setIsBatchPending(true)
    try {
      await Promise.all(
        selectedIds.map((id) =>
          updateAdminApplicationStatus(id, batchActionModal.status),
        ),
      )
      showToast(
        'success',
        `Successfully transitioned ${selectedIds.length} candidate(s) to ${batchActionModal.status}.`,
      )
      setSelectedIds([])
      setBatchActionModal(null)
      refetch()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update candidates'
      showToast('error', msg)
    } finally {
      setIsBatchPending(false)
    }
  }

  const filteredApps = useMemo(() => {
    if (!searchQuery.trim()) return applications
    const q = searchQuery.toLowerCase().trim()
    return applications.filter(
      (app) =>
        app.applicantName.toLowerCase().includes(q) ||
        app.applicantEmail.toLowerCase().includes(q) ||
        app.job.title.toLowerCase().includes(q) ||
        app.job.employer.name.toLowerCase().includes(q),
    )
  }, [applications, searchQuery])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Applications Inbox</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Review candidate submissions, inspect resumes, record screening notes, and manage the candidate pipeline.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Status filter buttons */}
          <div className="space-y-1.5">
            <div role="group" aria-label="Application status filter" className="flex flex-wrap gap-1.5">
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
              {filteredApps.length} application{filteredApps.length === 1 ? '' : 's'} shown
            </p>
          </div>

          {/* Job Filter Dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="filter-job" className="text-xs text-ink-muted shrink-0">
              Role:
            </label>
            <select
              id="filter-job"
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="rounded-md border border-hairline bg-surface-1 px-2.5 py-1 text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              <option value="ALL">All Curated Roles</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} ({job.employer.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative w-full">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Search by candidate name, email, or role..."
            aria-label="Search applications"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-hairline bg-surface-1 py-1.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          />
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
        <Alert variant="error" title="Failed to load applications">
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
      ) : filteredApps.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={<UserCheck className="h-10 w-10 text-ink-muted" />}
            title={searchQuery ? 'No matching candidates' : 'No applications found'}
            description={
              searchQuery
                ? `No candidates matched "${searchQuery}".`
                : statusFilter !== 'ALL'
                  ? `There are currently no submissions with "${statusFilter}" status.`
                  : 'Candidate applications will appear here as seekers apply to published listings.'
            }
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-ink">
              <thead className="border-b border-hairline bg-surface-2 text-xs font-semibold text-ink-muted">
                <tr>
                  {canMutate && (
                    <th scope="col" className="px-4 py-3 w-10 text-center">
                      <input
                        type="checkbox"
                        aria-label="Select all candidates"
                        checked={
                          filteredApps.length > 0 &&
                          selectedIds.length === filteredApps.length
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds(filteredApps.map((a) => a.id))
                          } else {
                            setSelectedIds([])
                          }
                        }}
                        className="h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong focus:ring-offset-canvas"
                      />
                    </th>
                  )}
                  <th scope="col" className="px-5 py-3">Applicant</th>
                  <th scope="col" className="px-5 py-3">Role & Employer</th>
                  <th scope="col" className="px-5 py-3">Submitted</th>
                  <th scope="col" className="px-5 py-3 text-center">Notes</th>
                  <th scope="col" className="px-5 py-3">Status</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredApps.map((app) => {
                  const notesCount = app._count?.notes ?? app.notes?.length ?? 0
                  const isChecked = selectedIds.includes(app.id)

                  return (
                    <tr
                      key={app.id}
                      className={`hover:bg-surface-2/40 transition-colors ${
                        isChecked ? 'bg-accent-strong/5' : ''
                      }`}
                    >
                      {canMutate && (
                        <td className="px-4 py-4 w-10 text-center">
                          <input
                            type="checkbox"
                            aria-label={`Select candidate ${app.applicantName}`}
                            checked={isChecked}
                            onChange={() => {
                              setSelectedIds((prev) =>
                                prev.includes(app.id)
                                  ? prev.filter((id) => id !== app.id)
                                  : [...prev, app.id],
                              )
                            }}
                            className="h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong focus:ring-offset-canvas"
                          />
                        </td>
                      )}
                      <td className="px-5 py-4 font-medium text-ink">
                        <button
                          type="button"
                          onClick={() => setSelectedApp(app)}
                          className="font-semibold text-ink hover:text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded text-left"
                        >
                          {app.applicantName}
                        </button>
                        <p className="mt-0.5 text-xs text-ink-muted">{app.applicantEmail}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-ink">{app.job.title}</div>
                        <p className="text-xs text-ink-muted">{app.job.employer.name}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-ink-muted">
                        {new Date(app.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4 text-center">
                        {notesCount > 0 ? (
                          <span className="inline-flex items-center gap-1 text-xs text-accent-strong font-medium">
                            <MessageSquare className="h-3 w-3" aria-hidden="true" />
                            {notesCount}
                          </span>
                        ) : (
                          <span className="text-xs text-ink-muted">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {getStatusBadge(app.status)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedApp(app)}
                        >
                          Review Candidate
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Floating Batch Action Bar */}
      {selectedIds.length > 0 && canMutate && (
        <div
          role="region"
          aria-label="Batch candidate actions"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex flex-wrap items-center gap-3 rounded-xl border border-hairline bg-surface-1 px-5 py-3 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center gap-2 border-r border-hairline pr-3">
            <CheckSquare className="h-4 w-4 text-accent-strong" aria-hidden="true" />
            <span className="text-xs font-semibold text-ink">
              {selectedIds.length} candidate{selectedIds.length === 1 ? '' : 's'} selected
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setBatchActionModal({
                  status: 'SHORTLISTED',
                  label: 'Advance to Interviewing',
                })
              }
              disabled={isBatchPending}
            >
              <UserCheck className="mr-1.5 h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
              Advance to Interviewing
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setBatchActionModal({
                  status: 'REJECTED',
                  label: 'Decline with Standard Template',
                })
              }
              disabled={isBatchPending}
              className="text-error hover:bg-error/10 hover:text-error"
            >
              <UserX className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Decline with Standard Template
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds([])}
              disabled={isBatchPending}
              className="text-ink-muted hover:text-ink text-xs"
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Batch Action Confirmation Modal */}
      {batchActionModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="presentation"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close confirmation dialog"
            className="fixed inset-0 w-full cursor-default bg-ink/40 backdrop-blur-xs transition-opacity motion-reduce:transition-none"
            onClick={() => !isBatchPending && setBatchActionModal(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="batch-confirm-title"
            aria-describedby="batch-confirm-description"
            tabIndex={-1}
            className="relative z-10 w-full max-w-md rounded-xl border border-hairline bg-surface-1 p-6 shadow-xl outline-none"
          >
            <h3 id="batch-confirm-title" className="font-display text-lg font-bold text-ink">
              Apply Batch Status Change?
            </h3>
            <p id="batch-confirm-description" className="mt-2 text-sm text-ink-muted">
              Are you sure you want to {batchActionModal.label.toLowerCase()} for{' '}
              <strong className="font-semibold text-ink">
                {selectedIds.length} candidate{selectedIds.length === 1 ? '' : 's'}
              </strong>
              ? This will immediately update their progression stage in the pipeline.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-hairline pt-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setBatchActionModal(null)}
                disabled={isBatchPending}
              >
                Cancel
              </Button>
              <Button
                variant={batchActionModal.status === 'REJECTED' ? 'secondary' : 'primary'}
                size="sm"
                onClick={executeBatchAction}
                disabled={isBatchPending}
                aria-busy={isBatchPending}
                className={
                  batchActionModal.status === 'REJECTED'
                    ? 'border-error/40 text-error hover:bg-error/10 hover:text-error'
                    : ''
                }
              >
                {isBatchPending ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Updating...
                  </>
                ) : (
                  'Confirm Batch Update'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Candidate Inspection Drawer */}
      {selectedApp && (
        <AdminCandidateDrawer
          application={selectedApp}
          isOpen={Boolean(selectedApp)}
          onClose={() => setSelectedApp(null)}
          onStatusUpdated={() => refetch()}
        />
      )}
    </div>
  )
}
