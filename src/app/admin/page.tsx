'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import {
  Building2,
  FileCheck2,
  FileText,
  Inbox,
  Plus,
} from 'lucide-react'
import { Alert, Badge, Button, Card, EmptyState, Skeleton } from '@/components/ui'
import { StatCard } from '@/components/admin/StatCard'
import { AdminPriorityQueue } from '@/components/admin/AdminPriorityQueue'
import {
  fetchAdminApplications,
  fetchAdminEmployers,
  fetchAdminInquiries,
  fetchAdminJobs,
} from '@/features/admin/api'
import type { InquiryStatus } from '@/features/admin/types'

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

function getInquiryStatusBadge(status: InquiryStatus) {
  switch (status) {
    case 'NEW':
      return <Badge variant="accent">New</Badge>
    case 'CONTACTED':
      return <Badge variant="neutral">Contacted</Badge>
    case 'QUALIFIED':
      return <Badge variant="trust">Qualified</Badge>
    case 'CONVERTED':
      return <Badge variant="trust">Converted</Badge>
    case 'DECLINED':
      return <Badge variant="error">Declined</Badge>
    default:
      return <Badge variant="neutral">{status}</Badge>
  }
}

function AdminOverviewSkeleton() {
  return (
    <div data-testid="admin-overview-skeleton" className="space-y-8">
      {/* 4 StatCard skeletons */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border-hairline bg-surface-1 p-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-5 rounded-full" />
            </div>
            <div className="mt-4 space-y-2">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-32" />
            </div>
          </Card>
        ))}
      </div>

      {/* Recent inquiries skeleton */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Card className="border-hairline bg-surface-1 p-6 space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      </div>
    </div>
  )
}

export default function AdminOverviewPage() {
  const {
    data: inquiries,
    isLoading: inquiriesLoading,
    error: inquiriesError,
    refetch: refetchInquiries,
  } = useQuery({
    queryKey: ['admin', 'inquiries'],
    queryFn: () => fetchAdminInquiries(),
  })

  const {
    data: employers,
    isLoading: employersLoading,
    error: employersError,
    refetch: refetchEmployers,
  } = useQuery({
    queryKey: ['admin', 'employers'],
    queryFn: () => fetchAdminEmployers(),
  })

  const {
    data: jobs,
    isLoading: jobsLoading,
    error: jobsError,
    refetch: refetchJobs,
  } = useQuery({
    queryKey: ['admin', 'jobs'],
    queryFn: () => fetchAdminJobs(),
  })

  const {
    data: applications,
    isLoading: applicationsLoading,
    error: applicationsError,
    refetch: refetchApplications,
  } = useQuery({
    queryKey: ['admin', 'applications'],
    queryFn: () => fetchAdminApplications(),
  })

  const isLoading =
    inquiriesLoading || employersLoading || jobsLoading || applicationsLoading
  const hasError = Boolean(
    inquiriesError || employersError || jobsError || applicationsError,
  )

  const handleRetry = () => {
    refetchInquiries()
    refetchEmployers()
    refetchJobs()
    refetchApplications()
  }

  const newInquiriesCount = inquiries
    ? inquiries.filter((inquiry) => inquiry.status === 'NEW').length
    : 0

  const verifiedEmployersCount = employers
    ? employers.filter((employer) => employer.verificationStatus === 'VERIFIED').length
    : 0

  const publishedJobsCount = jobs
    ? jobs.filter((job) => job.status === 'PUBLISHED').length
    : 0

  const receivedApplicationsCount = applications
    ? applications.filter((application) => application.status === 'RECEIVED').length
    : 0

  const recentInquiries = inquiries
    ? [...inquiries]
        .sort((a, b) => {
          const timeA = new Date(a.createdAt).getTime()
          const timeB = new Date(b.createdAt).getTime()
          if (isNaN(timeA) || isNaN(timeB)) return 0
          return timeB - timeA
        })
        .slice(0, 5)
    : []

  return (
    <div className="space-y-8">
      {/* Header and Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Operations health, inbound employer inquiries, and curation status.
          </p>
        </div>

        {/* Quick Action links */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/jobs/new"
            className="inline-flex items-center gap-1.5 rounded-md bg-ink px-3.5 py-2 text-sm font-medium text-canvas hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Compose Job</span>
          </Link>
          <Link
            href="/admin/employers"
            className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-3.5 py-2 text-sm font-medium text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            <Building2 className="h-4 w-4 text-accent-strong" aria-hidden="true" />
            <span>Add Employer</span>
          </Link>
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-3.5 py-2 text-sm font-medium text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            <Inbox className="h-4 w-4 text-accent-strong" aria-hidden="true" />
            <span>Triage Inquiries</span>
          </Link>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <AdminOverviewSkeleton />
      ) : hasError ? (
        <Alert variant="error" title="Could not load admin overview data">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Failed to load administration metrics. Please check your connection and try again.
            </span>
            <Button variant="secondary" size="sm" onClick={handleRetry}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : (
        <>
          {/* Priority Triage Queue */}
          <AdminPriorityQueue
            inquiries={inquiries}
            employers={employers}
            jobs={jobs}
          />

          {/* StatCards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="New Inquiries"
              value={newInquiriesCount}
              icon={Inbox}
              description="Awaiting staff qualification"
              href="/admin/inquiries"
            />
            <StatCard
              label="Verified Employers"
              value={verifiedEmployersCount}
              icon={Building2}
              description="Active vetted partners"
              href="/admin/employers"
            />
            <StatCard
              label="Published Jobs"
              value={publishedJobsCount}
              icon={FileCheck2}
              description="Live curated opportunities"
              href="/admin/jobs"
            />
            <StatCard
              label="Applications Received"
              value={receivedApplicationsCount}
              icon={FileText}
              description="Awaiting candidate review"
              href="/admin/applications"
            />
          </div>

          {/* Recent Inquiries section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-ink">Recent Inquiries</h2>
                <p className="text-xs text-ink-muted">
                  Latest 5 employer submissions requiring qualification
                </p>
              </div>
              <Link
                href="/admin/inquiries"
                className="text-sm font-medium text-accent-strong hover:underline"
              >
                View all inquiries →
              </Link>
            </div>

            {recentInquiries.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="No inquiries yet"
                description="When employers reach out through the employer inquiry form, their submissions will appear here for staff review and qualification."
                action={
                  <Link
                    href="/admin/inquiries"
                    className="inline-flex items-center justify-center rounded-md border border-hairline bg-surface-1 px-4 py-2 text-sm font-medium text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                  >
                    View inquiries inbox
                  </Link>
                }
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-hairline bg-surface-1">
                <table className="w-full text-left text-sm text-ink">
                  <thead className="border-b border-hairline bg-surface-2 text-xs uppercase tracking-wider text-ink-muted">
                    <tr>
                      <th scope="col" className="px-6 py-3 font-medium">Company</th>
                      <th scope="col" className="px-6 py-3 font-medium">Contact</th>
                      <th scope="col" className="px-6 py-3 font-medium">Role Title</th>
                      <th scope="col" className="px-6 py-3 font-medium">Submitted</th>
                      <th scope="col" className="px-6 py-3 font-medium">Status</th>
                      <th scope="col" className="px-6 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {recentInquiries.map((inquiry) => (
                      <tr
                        key={inquiry.id}
                        className="transition-colors hover:bg-surface-2/50"
                      >
                        <td className="px-6 py-4 font-medium text-ink">
                          {inquiry.companyName}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-ink">{inquiry.contactName}</div>
                          <div className="text-xs text-ink-muted">{inquiry.contactEmail}</div>
                        </td>
                        <td className="px-6 py-4 text-ink-muted">
                          {inquiry.roleTitle || '—'}
                        </td>
                        <td className="px-6 py-4 text-xs text-ink-muted whitespace-nowrap">
                          {formatDate(inquiry.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getInquiryStatusBadge(inquiry.status)}
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <Link
                            href="/admin/inquiries"
                            className="text-xs font-medium text-accent-strong hover:underline"
                          >
                            Review →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
