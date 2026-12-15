'use client'

import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { Button } from '@/components/ui'
import type { JobSummary, SavedJob } from '@/lib/api/types'
import { useAuth } from '@/lib/auth-provider'
import {
  fetchSavedJobs,
  removeSavedJob,
  saveJob,
  savedJobsQueryKey,
} from '@/features/saved-jobs/api'

interface SaveJobButtonProps {
  job: JobSummary
}

const signInLink =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-ink-subtle px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

export function SaveJobButton({ job }: SaveJobButtonProps) {
  const { user, loading } = useAuth()
  const queryClient = useQueryClient()
  const isSeeker = user?.role === 'seeker'

  const savedJobs = useQuery({
    queryKey: savedJobsQueryKey,
    queryFn: fetchSavedJobs,
    enabled: isSeeker,
  })

  const saved = savedJobs.data?.some((entry) => entry.jobId === job.id) ?? false

  const mutation = useMutation({
    mutationFn: async (nextSaved: boolean) => {
      if (nextSaved) await saveJob(job.id)
      else await removeSavedJob(job.id)
    },
    onMutate: async (nextSaved) => {
      await queryClient.cancelQueries({ queryKey: savedJobsQueryKey })
      const previous = queryClient.getQueryData<SavedJob[]>(savedJobsQueryKey)

      queryClient.setQueryData<SavedJob[]>(savedJobsQueryKey, (current) => {
        const list = current ?? []

        if (nextSaved) {
          if (list.some((entry) => entry.jobId === job.id)) return list
          const optimistic: SavedJob = {
            id: `optimistic-${job.id}`,
            userId: user?.id ?? '',
            jobId: job.id,
            job,
          }
          return [optimistic, ...list]
        }

        return list.filter((entry) => entry.jobId !== job.id)
      })

      return { previous }
    },
    onError: (_error, _nextSaved, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(savedJobsQueryKey, context.previous)
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: savedJobsQueryKey })
    },
  })

  const loginHref = `/login?next=${encodeURIComponent(`/jobs/${job.slug}`)}`

  if (loading) {
    return (
      <Button variant="secondary" disabled aria-busy="true">
        Save job
      </Button>
    )
  }

  if (!user) {
    return (
      <Link href={loginHref} className={signInLink}>
        <Bookmark aria-hidden="true" className="h-4 w-4" />
        Sign in to save
      </Link>
    )
  }

  if (!isSeeker) {
    return (
      <div className="flex flex-col gap-1">
        <Button variant="secondary" disabled aria-pressed={false}>
          Save job
        </Button>
        <p className="text-xs text-ink-muted">
          Saving is available to seeker accounts.
        </p>
      </div>
    )
  }

  const label = mutation.isPending
    ? saved
      ? 'Removing…'
      : 'Saving…'
    : saved
      ? 'Saved'
      : 'Save job'

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="secondary"
        onClick={() => {
          if (mutation.isPending) return
          mutation.mutate(!saved)
        }}
        disabled={mutation.isPending}
        aria-pressed={saved}
        aria-busy={mutation.isPending || undefined}
      >
        {saved ? (
          <BookmarkCheck aria-hidden="true" className="mr-2 h-4 w-4" />
        ) : (
          <Bookmark aria-hidden="true" className="mr-2 h-4 w-4" />
        )}
        {label}
      </Button>
      {mutation.isError && (
        <p role="alert" className="text-xs text-error">
          We could not update your saved jobs. Please try again.
        </p>
      )}
    </div>
  )
}
