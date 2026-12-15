import { z } from 'zod'
import { apiDelete, apiGet, apiPost } from '@/lib/api/client'
import type { JobAlert } from '@/lib/api/types'

export const alertsQueryKey = ['job-alerts'] as const

const optionalText = (max: number, message: string) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z.string().trim().max(max, message).optional(),
  )

export const createAlertSchema = z.object({
  query: optionalText(120, 'Search keyword must be 120 characters or fewer'),
  category: optionalText(80, 'Category must be 80 characters or fewer'),
  location: optionalText(120, 'Location must be 120 characters or fewer'),
  remote: z.boolean().optional(),
  employmentType: optionalText(40, 'Employment type must be 40 characters or fewer'),
  frequency: z.enum(['DAILY', 'WEEKLY'] as const).default('WEEKLY'),
})

export type CreateAlertInput = z.infer<typeof createAlertSchema>

export async function fetchJobAlerts(): Promise<JobAlert[]> {
  return apiGet<JobAlert[]>('/job-alerts')
}

export async function createJobAlert(input: CreateAlertInput): Promise<JobAlert> {
  return apiPost<JobAlert>('/job-alerts', input)
}

export async function deleteJobAlert(id: string): Promise<void> {
  await apiDelete(`/job-alerts/${encodeURIComponent(id)}`)
}
