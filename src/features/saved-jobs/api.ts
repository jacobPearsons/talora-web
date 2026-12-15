import { apiDelete, apiGet, apiPost } from '@/lib/api/client'
import type { SavedJob } from '@/lib/api/types'

export const savedJobsQueryKey = ['saved-jobs'] as const

export async function fetchSavedJobs(): Promise<SavedJob[]> {
  return apiGet<SavedJob[]>('/saved-jobs')
}

export async function saveJob(jobId: string): Promise<SavedJob> {
  return apiPost<SavedJob>('/saved-jobs', { jobId })
}

export async function removeSavedJob(jobId: string): Promise<void> {
  await apiDelete(`/saved-jobs/${encodeURIComponent(jobId)}`)
}
