'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import {
  Archive,
  CheckCircle,
  EyeOff,
  FileCheck2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { Alert, Badge, Button, ButtonLink, Card, EmptyState, Skeleton, focusRing } from '@/components/ui'
import {
  closeAdminJob,
  deleteAdminJob,
  fetchAdminJobs,
  publishAdminJob,
  unpublishAdminJob,
} from '@/features/admin/api'
import type { AdminJob, JobStatus } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'

type StatusFilter = 'ALL' | JobStatus

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Published', value: 'PUBLISHED' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Unpublished', value: 'UNPUBLISHED' },
  { label: 'Closed', value: 'CLOSED' },
]

function getJobStatusBadge(status: JobStatus) {
  switch (status) {
    case 'PUBLISHED':
      return <Badge variant="trust">Published</Badge>
    case 'CLOSED':
      return <Badge variant="error">Closed</Badge>
    case 'UNPUBLISHED':
      return <Badge variant="warning">Unpublished</Badge>
    case 'DRAFT':
    default:
      return <Badge variant="neutral">Draft</Badge>
  }
}

export default function AdminJobsPage() {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)

  const {
    data: jobs = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'jobs', statusFilter],
    queryFn: () =>
      fetchAdminJobs(
        statusFilter === 'ALL' ? undefined : { status: statusFilter },
      ),
  })

  const filteredJobs = useMemo(() => {
    if (!searchQuery.trim()) return jobs
    const q = searchQuery.toLowerCase().trim()
    return jobs.filter(
      (job) =>
        job.title.toLowerCase().includes(q) ||
        job.employer.name.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q),
    )
  }, [jobs, searchQuery])

  async function handlePublish(job: AdminJob) {
    if (!canMutate) return
    setActionError(null)
    try {
      await publishAdminJob(job.id)
      refetch()
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to publish job')
    }
  }

  async function handleUnpublish(job: AdminJob) {
    if (!canMutate) return
    setActionError(null)
    try {
      await unpublishAdminJob(job.id)
      refetch()
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to unpublish job')
    }
  }

  async function handleClose(job: AdminJob) {
    if (!canMutate) return
    setActionError(null)
    try {
      await closeAdminJob(job.id)
      refetch()
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to close job')
    }
  }

  async function handleDelete(job: AdminJob) {
    if (!canMutate) return
    if (!window.confirm(`Delete listing "${job.title}"? This cannot be undone.`)) return
    setActionError(null)
    try {
      await deleteAdminJob(job.id)
      refetch()
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete job')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Curated Jobs</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Compose, verify compensation, and publish curated roles on behalf of verified employers.
          </p>
        </div>

        {canMutate && (
          <ButtonLink href="/admin/jobs/new" className="self-start sm:self-auto">
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            Compose Job
          </ButtonLink>
        )}
      </div>

      {actionError && (
        <Alert variant="error" title="Action Failed">
          {actionError}
        </Alert>
      )}

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div role="group" aria-label="Job status filter" className="flex flex-wrap gap-1.5">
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
              {filteredJobs.length} job{filteredJobs.length === 1 ? '' : 's'} shown
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search jobs or employers..."
              aria-label="Search jobs"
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
        <Alert variant="error" title="Failed to load curated jobs">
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
      ) : filteredJobs.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={<FileCheck2 className="h-10 w-10 text-ink-muted" />}
            title={searchQuery ? 'No matching jobs' : 'No jobs found'}
            description={
              searchQuery
                ? `No jobs matched "${searchQuery}". Try adjusting your keywords.`
                : statusFilter !== 'ALL'
                  ? `There are currently no listings with "${statusFilter}" status.`
                  : 'Start by composing your first curated job listing for a verified employer.'
            }
            action={
              canMutate && !searchQuery && statusFilter === 'ALL' ? (
                <ButtonLink href="/admin/jobs/new">
                  <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Compose First Job
                </ButtonLink>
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
                  <th scope="col" className="px-5 py-3">Role</th>
                  <th scope="col" className="px-5 py-3">Employer</th>
                  <th scope="col" className="px-5 py-3">Location</th>
                  <th scope="col" className="px-5 py-3">Compensation</th>
                  <th scope="col" className="px-5 py-3">Status</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredJobs.map((job) => {
                  const salary =
                    job.salaryMin && job.salaryMax
                      ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}`
                      : job.salaryMin
                        ? `From $${job.salaryMin.toLocaleString()}`
                        : 'Unspecified'

                  return (
                    <tr key={job.id} className="hover:bg-surface-2/40 transition-colors">
                      <td className="px-5 py-4 font-medium text-ink">
                        <Link
                          href={`/admin/jobs/${job.id}/edit`}
                          className="hover:text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded"
                        >
                          {job.title}
                        </Link>
                        {job.featured && (
                          <span className="ml-2 inline-flex items-center rounded-pill bg-accent/20 px-2 py-0.5 text-[10px] font-semibold text-accent-strong">
                            Featured
                          </span>
                        )}
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-muted">
                          <span>{job.category}</span>
                          <span>· {job.seniority}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-ink-muted">
                        <Link
                          href={`/admin/employers/${job.employerId}`}
                          className="hover:text-ink hover:underline"
                        >
                          {job.employer.name}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-ink">{job.location}</div>
                        {job.remote && (
                          <span className="text-xs text-accent-strong">Remote</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs font-medium text-ink">
                        {salary}
                      </td>
                      <td className="px-5 py-4">
                        {getJobStatusBadge(job.status)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/jobs/${job.id}/edit`}
                            className="text-xs font-semibold text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded"
                          >
                            Edit
                          </Link>

                          {canMutate && (
                            <>
                              {job.status !== 'PUBLISHED' ? (
                                <button
                                  type="button"
                                  onClick={() => handlePublish(job)}
                                  className="inline-flex items-center text-xs text-trust hover:underline"
                                  title="Publish immediately"
                                >
                                  <CheckCircle className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                  Publish
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleUnpublish(job)}
                                  className="inline-flex items-center text-xs text-ink hover:underline"
                                  title="Unpublish to draft"
                                >
                                  <EyeOff className="mr-1 h-3.5 w-3.5 text-warning" aria-hidden="true" />
                                  Unpublish
                                </button>
                              )}

                              {job.status !== 'CLOSED' && (
                                <button
                                  type="button"
                                  onClick={() => handleClose(job)}
                                  className="inline-flex items-center text-xs text-ink-muted hover:text-ink hover:underline"
                                  title="Close listing"
                                >
                                  <Archive className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                  Close
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDelete(job)}
                                className="text-ink-muted hover:text-error"
                                title="Delete listing"
                                aria-label={`Delete ${job.title}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
