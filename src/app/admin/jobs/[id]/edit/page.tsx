'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { Alert, Button, Skeleton } from '@/components/ui'
import { JobComposerForm } from '@/components/admin/JobComposerForm'
import { fetchAdminJobById } from '@/features/admin/api'

export default function AdminEditJobPage() {
  const params = useParams()
  const id = typeof params?.id === 'string' ? params.id : ''

  const {
    data: job,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'job', id],
    queryFn: () => fetchAdminJobById(id),
    enabled: Boolean(id),
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (isError || !job) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/jobs"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Curated Jobs
        </Link>
        <Alert variant="error" title="Job Not Found">
          <div className="mt-2 flex items-center justify-between">
            <p className="text-sm">
              {error instanceof Error ? error.message : 'Unable to find this job posting.'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link
          href="/admin/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Curated Jobs
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Edit Curated Job</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Update role description, compensation, or publishing status for {job.employer.name}.
        </p>
      </div>

      <JobComposerForm initialData={job} />
    </div>
  )
}
