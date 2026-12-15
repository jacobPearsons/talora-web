'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bookmark, MapPin, Search, Send, Trash2 } from 'lucide-react'
import { Alert, Badge, Button, Card, EmptyState, Skeleton } from '@/components/ui'
import { QuickApplyModal } from '@/components/dashboard/QuickApplyModal'
import {
  fetchSavedJobs,
  removeSavedJob,
  savedJobsQueryKey,
} from '@/features/saved-jobs/api'
import type { SavedJob } from '@/lib/api/types'

function formatSalary(job: SavedJob['job']): string | null {
  if (job.salaryMin === null && job.salaryMax === null) return null
  try {
    const fmt = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: job.currency || 'USD',
      maximumFractionDigits: 0,
    })
    if (job.salaryMin !== null && job.salaryMax !== null) {
      return `${fmt.format(job.salaryMin)}–${fmt.format(job.salaryMax)}`
    }
    if (job.salaryMin !== null) return `From ${fmt.format(job.salaryMin)}`
    return `Up to ${fmt.format(job.salaryMax!)}`
  } catch {
    return null
  }
}

export default function SavedJobsPage() {
  const queryClient = useQueryClient()
  const [actionError, setActionError] = useState<string | null>(null)
  const [successNotice, setSuccessNotice] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [remoteOnly, setRemoteOnly] = useState(false)
  const [quickApplyJob, setQuickApplyJob] = useState<SavedJob['job'] | null>(null)

  const {
    data: savedJobs,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: savedJobsQueryKey,
    queryFn: fetchSavedJobs,
  })

  const removeMutation = useMutation({
    mutationFn: (jobId: string) => removeSavedJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: savedJobsQueryKey })
      setActionError(null)
    },
    onError: (err: Error) => {
      setActionError(err.message || 'Could not remove saved job. Please try again.')
    },
  })

  const filteredJobs = useMemo(() => {
    if (!savedJobs) return []
    const q = searchQuery.toLowerCase().trim()

    return savedJobs.filter((saved: SavedJob) => {
      if (remoteOnly && !saved.job.remote) return false
      if (!q) return true

      const titleMatch = saved.job.title?.toLowerCase().includes(q)
      const companyMatch =
        saved.job.company?.toLowerCase().includes(q) ||
        saved.job.employer?.name?.toLowerCase().includes(q)
      const locationMatch = saved.job.location?.toLowerCase().includes(q)
      const tagMatch = saved.job.tags?.some((t) => t.toLowerCase().includes(q))

      return Boolean(titleMatch || companyMatch || locationMatch || tagMatch)
    })
  }, [savedJobs, searchQuery, remoteOnly])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-ink md:text-2xl">
            Saved Roles
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Bookmarked positions you want to review or apply to later.
          </p>
        </div>
        <Link
          href="/jobs"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-ink-subtle px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong shrink-0"
        >
          Explore more roles
        </Link>
      </div>

      {successNotice && (
        <Alert variant="info" title="Application submitted">
          {successNotice}
        </Alert>
      )}

      {actionError && (
        <Alert variant="error" title="Action failed">
          {actionError}
        </Alert>
      )}

      {error && (
        <Alert variant="error" title="Could not load saved roles">
          <div className="flex items-center justify-between gap-4">
            <span>Failed to fetch your saved jobs.</span>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Filter and Search Bar */}
      {savedJobs && savedJobs.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-hairline bg-surface-1 p-4 shadow-xs">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved roles by title, company, or skill..."
              aria-label="Search saved roles"
              className="min-h-11 w-full rounded-lg border border-hairline bg-surface-2 pl-9 pr-3 py-2 text-base text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong sm:text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-ink cursor-pointer shrink-0 select-none">
            <input
              type="checkbox"
              checked={remoteOnly}
              onChange={(e) => setRemoteOnly(e.target.checked)}
              aria-label="Remote only"
              className="h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong"
            />
            <span>Remote only</span>
          </label>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
      ) : savedJobs && savedJobs.length > 0 ? (
        filteredJobs.length > 0 ? (
          <div className="space-y-4">
            {filteredJobs.map((saved: SavedJob) => {
              const salary = formatSalary(saved.job)
              const targetJobId = saved.jobId || saved.job?.id

              return (
                <Card key={saved.id} className="p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/jobs/${saved.job.slug}`}
                          className="text-lg font-semibold text-ink hover:text-accent-strong transition-colors"
                        >
                          {saved.job.title}
                        </Link>
                        {saved.job.remote && <Badge variant="neutral">Remote</Badge>}
                        {saved.job.featured && <Badge variant="accent">Featured</Badge>}
                      </div>

                      <p className="text-sm font-medium text-ink">
                        {saved.job.company || saved.job.employer?.name}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{saved.job.location}</span>
                        </div>
                        {salary && <span>• {salary}</span>}
                        {saved.job.employmentType && <span>• {saved.job.employmentType}</span>}
                      </div>

                      {saved.job.tags && saved.job.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {saved.job.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs text-ink-muted"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setQuickApplyJob(saved.job)}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Quick Apply</span>
                      </Button>
                      <Link
                        href={`/jobs/${saved.job.slug}`}
                        className="inline-flex min-h-11 items-center justify-center rounded-md border border-hairline bg-surface-2 px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-hairline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                      >
                        View role
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${saved.job.title} from saved jobs`}
                        disabled={removeMutation.isPending}
                        onClick={() => removeMutation.mutate(targetJobId)}
                      >
                        <Trash2 className="h-4 w-4 text-ink-muted hover:text-error" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <p className="text-sm text-ink-muted">
              No saved jobs match your current search or filter criteria.
            </p>
          </Card>
        )
      ) : (
        <EmptyState
          icon={Bookmark}
          title="No saved roles"
          description="You haven't saved any jobs yet. When browsing positions, use the Save button to keep track of roles you want to revisit."
          action={
            <Link
              href="/jobs"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-6 py-2.5 text-sm font-medium text-canvas hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              Browse curated jobs
            </Link>
          }
        />
      )}

      {/* Quick Apply Modal */}
      <QuickApplyModal
        job={quickApplyJob}
        isOpen={Boolean(quickApplyJob)}
        onClose={() => setQuickApplyJob(null)}
        onSuccess={() => {
          setSuccessNotice(`Application submitted successfully for ${quickApplyJob?.title}!`)
          setQuickApplyJob(null)
        }}
      />
    </div>
  )
}
