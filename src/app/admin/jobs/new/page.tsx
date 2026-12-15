'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { JobComposerForm } from '@/components/admin/JobComposerForm'
import { Skeleton } from '@/components/ui'

function NewJobContent() {
  const searchParams = useSearchParams()
  const employerId = searchParams.get('employerId') ?? undefined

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
        <h1 className="text-2xl font-bold tracking-tight text-ink">Compose Curated Job</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Create an editorial listing on behalf of a verified employer.
        </p>
      </div>

      <JobComposerForm preselectedEmployerId={employerId} />
    </div>
  )
}

export default function AdminNewJobPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewJobContent />
    </Suspense>
  )
}
