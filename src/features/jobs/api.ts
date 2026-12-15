import type { JobFacets, JobSummary } from '@/lib/api/types'

export interface JobFilters {
  q?: string
  category?: string
  seniority?: string
  location?: string
  remote?: boolean
  employmentType?: string
  cursor?: string
  limit?: number
}

export type JobsSearchParams = Record<string, string | string[] | undefined>

export const DEFAULT_JOBS_LIMIT = 20
export const MIN_JOBS_LIMIT = 1
export const MAX_JOBS_LIMIT = 50

const JOBS_REVALIDATE_SECONDS = 60
const FACETS_REVALIDATE_SECONDS = 300

const filterLimits = {
  q: 120,
  category: 80,
  seniority: 40,
  location: 120,
  employmentType: 40,
  cursor: 160,
} as const

type FilterKey = keyof typeof filterLimits

function readParam(value: string | string[] | undefined, maxLength: number): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value
  if (typeof raw !== 'string') return undefined

  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > maxLength) return undefined

  return trimmed
}

function readFilter(params: JobsSearchParams, key: FilterKey): string | undefined {
  return readParam(params[key], filterLimits[key])
}

export function parseJobFilters(params: JobsSearchParams): JobFilters {
  const remoteValue = readParam(params.remote, 5)
  const remote =
    remoteValue === 'true' ? true : remoteValue === 'false' ? false : undefined

  const limitValue = readParam(params.limit, 3)
  const parsedLimit = limitValue ? Number(limitValue) : Number.NaN
  const limit =
    Number.isInteger(parsedLimit) &&
    parsedLimit >= MIN_JOBS_LIMIT &&
    parsedLimit <= MAX_JOBS_LIMIT
      ? parsedLimit
      : undefined

  return {
    q: readFilter(params, 'q'),
    category: readFilter(params, 'category'),
    seniority: readFilter(params, 'seniority'),
    location: readFilter(params, 'location'),
    remote,
    employmentType: readFilter(params, 'employmentType'),
    cursor: readFilter(params, 'cursor'),
    limit,
  }
}

export function buildJobsQuery(filters: JobFilters): string {
  const params = new URLSearchParams()

  if (filters.q) params.set('q', filters.q)
  if (filters.category) params.set('category', filters.category)
  if (filters.seniority) params.set('seniority', filters.seniority)
  if (filters.location) params.set('location', filters.location)
  if (filters.employmentType) params.set('employmentType', filters.employmentType)
  if (filters.remote !== undefined) params.set('remote', String(filters.remote))
  if (filters.cursor) params.set('cursor', filters.cursor)
  if (filters.limit !== undefined) params.set('limit', String(filters.limit))

  return params.toString()
}

export function hasActiveFilters(filters: JobFilters): boolean {
  return Boolean(
    filters.q ||
      filters.category ||
      filters.seniority ||
      filters.location ||
      filters.employmentType ||
      filters.remote !== undefined ||
      filters.cursor,
  )
}

export async function fetchJobs(
  filters: JobFilters,
): Promise<{ items: JobSummary[]; pagination: { total: number; cursor: string | null } }> {
  const { serverPage } = await import('@/lib/api/server')
  const query = buildJobsQuery({
    ...filters,
    limit: filters.limit ?? DEFAULT_JOBS_LIMIT,
  })

  return serverPage<JobSummary>(query ? `/jobs?${query}` : '/jobs', JOBS_REVALIDATE_SECONDS)
}

export async function fetchJobFacets(): Promise<JobFacets> {
  const { serverGet } = await import('@/lib/api/server')
  return serverGet<JobFacets>('/jobs/facets', FACETS_REVALIDATE_SECONDS)
}
