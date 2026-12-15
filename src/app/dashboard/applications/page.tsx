'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, FileText } from 'lucide-react'
import { Alert, Button, Card, EmptyState, Skeleton } from '@/components/ui'
import { ApplicationStatusBadge } from '@/components/dashboard/ApplicationStatusBadge'
import { ApplicationStageTimeline } from '@/components/dashboard/ApplicationStageTimeline'
import {
  applicationsQueryKey,
  fetchMyApplications,
  withdrawApplication,
} from '@/features/applications/api'
import type { Application, ApplicationStatus } from '@/lib/api/types'

type StageFilterTab = 'all' | 'active' | 'interviews' | 'closed'

const ACTIVE_STATUSES: ApplicationStatus[] = [
  'RECEIVED',
  'SUBMITTED',
  'UNDER_REVIEW',
  'REVIEWING',
  'SHORTLISTED',
  'INTERVIEWING',
]

const INTERVIEW_STATUSES: ApplicationStatus[] = ['INTERVIEWING']

const CLOSED_STATUSES: ApplicationStatus[] = [
  'OFFER',
  'OFFERED',
  'HIRED',
  'REJECTED',
  'WITHDRAWN',
]

function formatDate(dateInput: string): string {
  try {
    return new Date(dateInput).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return dateInput
  }
}

export default function ApplicationsPage() {
  const queryClient = useQueryClient()
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<StageFilterTab>('all')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')

  const {
    data: applications,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: applicationsQueryKey,
    queryFn: fetchMyApplications,
  })

  const withdrawMutation = useMutation({
    mutationFn: (id: string) => withdrawApplication(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationsQueryKey })
      setWithdrawingId(null)
      setActionError(null)
    },
    onError: (err: Error) => {
      setActionError(err.message || 'Could not withdraw application. Please try again.')
    },
  })

  const counts = useMemo(() => {
    if (!applications) return { all: 0, active: 0, interviews: 0, closed: 0 }
    return {
      all: applications.length,
      active: applications.filter((a) => ACTIVE_STATUSES.includes(a.status)).length,
      interviews: applications.filter((a) => INTERVIEW_STATUSES.includes(a.status)).length,
      closed: applications.filter((a) => CLOSED_STATUSES.includes(a.status)).length,
    }
  }, [applications])

  const filteredApplications = useMemo(() => {
    if (!applications) return []
    let list = [...applications]

    if (activeTab === 'active') {
      list = list.filter((a) => ACTIVE_STATUSES.includes(a.status))
    } else if (activeTab === 'interviews') {
      list = list.filter((a) => INTERVIEW_STATUSES.includes(a.status))
    } else if (activeTab === 'closed') {
      list = list.filter((a) => CLOSED_STATUSES.includes(a.status))
    }

    list.sort((a, b) => {
      const timeA = new Date(a.submittedAt).getTime()
      const timeB = new Date(b.submittedAt).getTime()
      return sortOrder === 'newest' ? timeB - timeA : timeA - timeB
    })

    return list
  }, [applications, activeTab, sortOrder])

  const tabOptions: { key: StageFilterTab; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'interviews', label: 'Interviews', count: counts.interviews },
    { key: 'closed', label: 'Closed', count: counts.closed },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-ink md:text-2xl">
            My Applications
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Track your submissions and review current hiring stages.
          </p>
        </div>
        <Link
          href="/jobs"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-ink-subtle px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong shrink-0"
        >
          Browse more jobs
        </Link>
      </div>

      {actionError && (
        <Alert variant="error" title="Action failed">
          {actionError}
        </Alert>
      )}

      {error && (
        <Alert variant="error" title="Could not load applications">
          <div className="flex items-center justify-between gap-4">
            <span>Failed to fetch your applications.</span>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Filter Tabs & Sort Controls */}
      {applications && applications.length > 0 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-hairline pb-4">
          <div
            role="tablist"
            aria-label="Filter applications by stage"
            className="flex flex-wrap items-center gap-2"
          >
            {tabOptions.map((tab) => {
              const isSelected = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  role="tab"
                  id={`tab-${tab.key}`}
                  aria-selected={isSelected}
                  aria-controls={`panel-${tab.key}`}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
                    isSelected
                      ? 'bg-ink text-canvas shadow-xs'
                      : 'bg-surface-2 text-ink-muted hover:bg-hairline hover:text-ink'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      isSelected ? 'bg-surface-1/20 text-canvas' : 'bg-surface-1 text-ink-muted'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-applications" className="text-xs text-ink-muted shrink-0">
              Sort by:
            </label>
            <select
              id="sort-applications"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              className="rounded-md border border-hairline bg-surface-1 px-2.5 py-1 text-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
        </div>
      ) : applications && applications.length > 0 ? (
        filteredApplications.length > 0 ? (
          <div className="space-y-4">
            {filteredApplications.map((application: Application) => {
              const isConfirming = withdrawingId === application.id
              const canWithdraw =
                application.status !== 'WITHDRAWN' &&
                application.status !== 'REJECTED' &&
                application.status !== 'HIRED'

              return (
                <Card key={application.id} className="p-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/jobs/${application.job.slug}`}
                          className="text-lg font-semibold text-ink hover:text-accent-strong transition-colors"
                        >
                          {application.job.title}
                        </Link>
                        <ApplicationStatusBadge status={application.status} />
                      </div>

                      <p className="text-sm text-ink-muted">
                        {application.job.employer.name} · {application.job.location}
                      </p>

                      <p className="text-xs text-ink-muted">
                        Applied on {formatDate(application.submittedAt)}
                        {application.resumeFileName && ` · Resume: ${application.resumeFileName}`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/jobs/${application.job.slug}`}
                        className="inline-flex min-h-11 items-center justify-center rounded-md border border-hairline bg-surface-2 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-hairline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                      >
                        View role
                      </Link>

                      {canWithdraw && !isConfirming && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setActionError(null)
                            setWithdrawingId(application.id)
                          }}
                        >
                          Withdraw
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Stage Progress Stepper */}
                  <div className="mt-5 border-t border-hairline pt-4">
                    <ApplicationStageTimeline
                      currentStatus={application.status}
                      updatedAt={application.updatedAt}
                    />
                  </div>

                  {/* Withdraw confirmation region */}
                  {isConfirming && (
                    <div
                      role="region"
                      aria-label="Confirm withdrawal"
                      className="mt-4 rounded-md border border-hairline bg-surface-2 p-4 text-sm"
                    >
                      <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 h-5 w-5 text-accent-strong shrink-0" aria-hidden="true" />
                        <div className="space-y-3 flex-1">
                          <p className="text-ink font-medium">
                            Are you sure you want to withdraw your application for{' '}
                            <span className="font-semibold">{application.job.title}</span>?
                          </p>
                          <p className="text-xs text-ink-muted">
                            This action will notify the hiring team that you are no longer
                            available for this opening. It cannot be undone.
                          </p>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={withdrawMutation.isPending}
                              onClick={() => withdrawMutation.mutate(application.id)}
                            >
                              {withdrawMutation.isPending ? 'Withdrawing...' : 'Yes, withdraw'}
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={withdrawMutation.isPending}
                              onClick={() => setWithdrawingId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <p className="text-sm text-ink-muted">
              No applications in this category.
            </p>
          </Card>
        )
      ) : (
        <EmptyState
          icon={FileText}
          title="No applications yet"
          description="You haven't submitted any applications yet. When you apply to curated roles, they will appear here with live review updates."
          action={
            <Link
              href="/jobs"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-6 py-2.5 text-sm font-medium text-canvas hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              Explore curated jobs
            </Link>
          }
        />
      )}
    </div>
  )
}
