'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Bell, Bookmark, Briefcase, FileText, Users } from 'lucide-react'
import { Alert, Button, Card, Skeleton } from '@/components/ui'
import { ApplicationStatusBadge } from '@/components/dashboard/ApplicationStatusBadge'
import {
  calculateCompleteness,
  ProfileCompletenessCard,
} from '@/components/dashboard/ProfileCompletenessCard'
import { applicationsQueryKey, fetchMyApplications } from '@/features/applications/api'
import { fetchSavedJobs, savedJobsQueryKey } from '@/features/saved-jobs/api'
import { alertsQueryKey, fetchJobAlerts } from '@/features/alerts/api'
import { useAuth } from '@/lib/auth-provider'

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

function formatRelativeTime(dateInput: string): string {
  try {
    const diffMs = Date.now() - new Date(dateInput).getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)
    if (diffHours < 1) return 'Updated recently'
    if (diffHours < 24) return `Updated ${diffHours} hour${diffHours === 1 ? '' : 's'} ago`
    return `Updated ${diffDays} day${diffDays === 1 ? '' : 's'} ago`
  } catch {
    return 'Updated recently'
  }
}

export default function DashboardOverviewPage() {
  const router = useRouter()
  const { user } = useAuth()
  const completeness = user ? calculateCompleteness(user) : null

  const {
    data: applications,
    isLoading: applicationsLoading,
    error: applicationsError,
    refetch: refetchApplications,
  } = useQuery({
    queryKey: applicationsQueryKey,
    queryFn: fetchMyApplications,
  })

  const {
    data: savedJobs,
    isLoading: savedLoading,
    error: savedError,
    refetch: refetchSaved,
  } = useQuery({
    queryKey: savedJobsQueryKey,
    queryFn: fetchSavedJobs,
  })

  const {
    data: alerts,
    isLoading: alertsLoading,
    error: alertsError,
    refetch: refetchAlerts,
  } = useQuery({
    queryKey: alertsQueryKey,
    queryFn: fetchJobAlerts,
  })

  const latestApplication = applications && applications.length > 0 ? applications[0] : null
  const anyError = applicationsError || savedError || alertsError

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-ink md:text-2xl">
          Welcome back, {user?.name?.split(' ')[0] ?? 'there'}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Here is an overview of your active applications, saved roles, and alert settings.
        </p>
      </div>

      {/* Quick Actions Toolbar */}
      <nav aria-label="Quick actions" className="flex flex-wrap items-center gap-3">
        <Link
          href="/jobs"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-hairline bg-surface-1 px-4 py-2.5 text-sm font-semibold text-ink shadow-xs hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        >
          <Briefcase className="h-4 w-4 text-accent-strong" aria-hidden="true" />
          <span>Browse Openings</span>
        </Link>
        <Link
          href="/dashboard/profile"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-hairline bg-surface-1 px-4 py-2.5 text-sm font-semibold text-ink shadow-xs hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        >
          <FileText className="h-4 w-4 text-accent-strong" aria-hidden="true" />
          <span>Upload Updated Resume</span>
        </Link>
        <Link
          href="/dashboard/mentorship"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-hairline bg-surface-1 px-4 py-2.5 text-sm font-semibold text-ink shadow-xs hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        >
          <Users className="h-4 w-4 text-accent-strong" aria-hidden="true" />
          <span>Review Mentorship Matches</span>
        </Link>
      </nav>

      {/* Profile Completeness Encouragement Banner */}
      {completeness && completeness.score < 100 && (
        <ProfileCompletenessCard
          user={user}
          onSectionClick={() => router.push('/dashboard/profile')}
        />
      )}

      {anyError && (
        <Alert variant="error" title="Could not load all dashboard data">
          <div className="flex items-center justify-between gap-4">
            <span>Some dashboard data could not be retrieved.</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                refetchApplications()
                refetchSaved()
                refetchAlerts()
              }}
            >
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Summary metric cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-ink-muted">Applications</span>
            <FileText className="h-4 w-4 text-accent-strong" aria-hidden="true" />
          </div>
          <div className="mt-4">
            {applicationsLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <span className="text-3xl font-semibold text-ink">
                {applications?.length ?? 0}
              </span>
            )}
            <p className="mt-1 text-xs text-ink-muted">
              <Link href="/dashboard/applications" className="hover:underline">
                View all applications →
              </Link>
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-ink-muted">Saved roles</span>
            <Bookmark className="h-4 w-4 text-accent-strong" aria-hidden="true" />
          </div>
          <div className="mt-4">
            {savedLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <span className="text-3xl font-semibold text-ink">{savedJobs?.length ?? 0}</span>
            )}
            <p className="mt-1 text-xs text-ink-muted">
              <Link href="/dashboard/saved-jobs" className="hover:underline">
                View saved roles →
              </Link>
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-ink-muted">Job alerts</span>
            <Bell className="h-4 w-4 text-accent-strong" aria-hidden="true" />
          </div>
          <div className="mt-4">
            {alertsLoading ? (
              <Skeleton className="h-8 w-12" />
            ) : (
              <span className="text-3xl font-semibold text-ink">{alerts?.length ?? 0}</span>
            )}
            <p className="mt-1 text-xs text-ink-muted">
              <Link href="/dashboard/alerts" className="hover:underline">
                Manage alerts →
              </Link>
            </p>
          </div>
        </Card>
      </div>

      {/* Latest application banner or callout */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-ink">Latest Application</h3>
          {applications && applications.length > 0 && (
            <Link
              href="/dashboard/applications"
              className="text-sm font-medium text-accent-strong hover:underline"
            >
              See all ({applications.length})
            </Link>
          )}
        </div>

        {applicationsLoading ? (
          <Skeleton className="h-28 w-full rounded-lg" />
        ) : latestApplication ? (
          <Card className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-semibold text-ink">{latestApplication.job.title}</h4>
                  <ApplicationStatusBadge status={latestApplication.status} />
                </div>
                <p className="text-sm text-ink-muted">
                  {latestApplication.job.employer.name} · {latestApplication.job.location}
                </p>
                <p className="text-xs text-ink-muted">
                  Submitted on {formatDate(latestApplication.submittedAt)} ·{' '}
                  {formatRelativeTime(latestApplication.updatedAt || latestApplication.submittedAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/jobs/${latestApplication.job.slug}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-md border border-ink-subtle px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                >
                  View role
                </Link>
                <Link
                  href="/dashboard/applications"
                  className="inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-medium text-canvas transition-colors hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                >
                  Manage application
                </Link>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="p-8 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 text-ink-muted">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </div>
            <h4 className="mt-3 text-base font-semibold text-ink">No applications yet</h4>
            <p className="mt-1 text-sm text-ink-muted max-w-md mx-auto">
              Explore our curated openings to find roles from verified employers with transparent
              salaries.
            </p>
            <div className="mt-5">
              <Link
                href="/jobs"
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-5 py-2 text-sm font-medium text-canvas transition-colors hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
              >
                Browse curated jobs
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
