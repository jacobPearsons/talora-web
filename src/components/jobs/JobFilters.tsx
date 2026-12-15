'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import type { FacetGroup, JobFacets } from '@/lib/api/types'
import {
  buildJobsQuery,
  hasActiveFilters,
  type JobFilters as JobFilterValues,
} from '@/features/jobs/api'

interface JobFiltersProps {
  filters: JobFilterValues
  facets: JobFacets
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

const selectClass = `min-h-11 rounded-md border border-ink-subtle bg-surface-1 px-3 py-2 text-base text-ink sm:text-[15px] ${focusRing}`

function facetValues(
  groups: FacetGroup[],
  key: 'category' | 'seniority' | 'employmentType',
): string[] {
  const values = new Set<string>()
  for (const group of groups) {
    const value = group[key]
    if (value) values.add(value)
  }
  return [...values]
}

function formatLabel(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

function withSelected(values: string[], selected?: string): string[] {
  if (!selected || values.includes(selected)) return values
  return [selected, ...values]
}

export function JobFilters({ filters, facets }: JobFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [queryDraft, setQueryDraft] = useState(filters.q ?? '')
  const [locationDraft, setLocationDraft] = useState(filters.location ?? '')
  const syncedQuery = useRef(filters.q ?? '')
  const syncedLocation = useRef(filters.location ?? '')
  const queryDirty = useRef(false)
  const locationDirty = useRef(false)

  const navigate = useCallback(
    (patch: Partial<JobFilterValues>) => {
      const next: JobFilterValues = { ...filters, ...patch, cursor: undefined }
      const query = buildJobsQuery(next)
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    },
    [filters, pathname, router],
  )

  useEffect(() => {
    const next = filters.q ?? ''
    syncedQuery.current = next
    if (!queryDirty.current) setQueryDraft(next)
  }, [filters.q])

  useEffect(() => {
    const next = filters.location ?? ''
    syncedLocation.current = next
    if (!locationDirty.current) setLocationDraft(next)
  }, [filters.location])

  useEffect(() => {
    const trimmed = queryDraft.trim()
    if (trimmed === syncedQuery.current) {
      queryDirty.current = false
      return
    }

    const timer = window.setTimeout(() => {
      syncedQuery.current = trimmed
      queryDirty.current = false
      navigate({ q: trimmed || undefined })
    }, 250)

    return () => window.clearTimeout(timer)
  }, [queryDraft, navigate])

  useEffect(() => {
    const trimmed = locationDraft.trim()
    if (trimmed === syncedLocation.current) {
      locationDirty.current = false
      return
    }

    const timer = window.setTimeout(() => {
      syncedLocation.current = trimmed
      locationDirty.current = false
      navigate({ location: trimmed || undefined })
    }, 250)

    return () => window.clearTimeout(timer)
  }, [locationDraft, navigate])

  const categories = withSelected(
    facetValues(facets.categories, 'category'),
    filters.category,
  )
  const seniorities = withSelected(
    facetValues(facets.seniorities, 'seniority'),
    filters.seniority,
  )
  const employmentTypes = withSelected(
    facetValues(facets.employmentTypes, 'employmentType'),
    filters.employmentType,
  )
  const filtersActive = hasActiveFilters(filters)

  function clearFilters() {
    setQueryDraft('')
    setLocationDraft('')
    syncedQuery.current = ''
    syncedLocation.current = ''
    queryDirty.current = false
    locationDirty.current = false
    router.replace(pathname, { scroll: false })
  }

  return (
    <form
      aria-label="Filter jobs"
      onSubmit={(event) => event.preventDefault()}
      className="rounded-lg border border-hairline bg-surface-1 p-4 md:p-5"
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <div className="xl:col-span-2">
          <Input
            label="Search jobs"
            type="search"
            value={queryDraft}
            onChange={(event) => {
              queryDirty.current = true
              setQueryDraft(event.target.value)
            }}
            placeholder="Role, company, or keyword"
            className="min-h-11"
            autoComplete="off"
          />
        </div>

        <Input
          label="Location"
          type="search"
          value={locationDraft}
          onChange={(event) => {
            locationDirty.current = true
            setLocationDraft(event.target.value)
          }}
          placeholder="City or region"
          className="min-h-11"
          autoComplete="off"
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="filter-category" className="text-sm font-medium text-ink">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category ?? ''}
            onChange={(event) =>
              navigate({ category: event.target.value || undefined })
            }
            className={selectClass}
          >
            <option value="">All categories</option>
            {categories.map((value) => (
              <option key={value} value={value}>
                {formatLabel(value)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="filter-seniority" className="text-sm font-medium text-ink">
            Seniority
          </label>
          <select
            id="filter-seniority"
            value={filters.seniority ?? ''}
            onChange={(event) =>
              navigate({ seniority: event.target.value || undefined })
            }
            className={selectClass}
          >
            <option value="">All levels</option>
            {seniorities.map((value) => (
              <option key={value} value={value}>
                {formatLabel(value)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="filter-employment-type" className="text-sm font-medium text-ink">
            Employment type
          </label>
          <select
            id="filter-employment-type"
            value={filters.employmentType ?? ''}
            onChange={(event) =>
              navigate({ employmentType: event.target.value || undefined })
            }
            className={selectClass}
          >
            <option value="">All types</option>
            {employmentTypes.map((value) => (
              <option key={value} value={value}>
                {formatLabel(value)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtersActive && (
        <div
          className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-3"
          role="region"
          aria-label="Active filters"
        >
          <span className="text-xs font-medium text-ink-muted">Active:</span>
          {filters.q && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-ink">
              <span>Search: {filters.q}</span>
              <button
                type="button"
                onClick={() => {
                  setQueryDraft('')
                  syncedQuery.current = ''
                  queryDirty.current = false
                  navigate({ q: undefined })
                }}
                className="ml-0.5 rounded-full p-0.5 hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                aria-label={`Clear search "${filters.q}"`}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}
          {filters.location && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-ink">
              <span>Location: {filters.location}</span>
              <button
                type="button"
                onClick={() => {
                  setLocationDraft('')
                  syncedLocation.current = ''
                  locationDirty.current = false
                  navigate({ location: undefined })
                }}
                className="ml-0.5 rounded-full p-0.5 hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                aria-label={`Clear location "${filters.location}"`}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}
          {filters.category && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-ink">
              <span>{formatLabel(filters.category)}</span>
              <button
                type="button"
                onClick={() => navigate({ category: undefined })}
                className="ml-0.5 rounded-full p-0.5 hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                aria-label={`Clear ${formatLabel(filters.category)} filter`}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}
          {filters.seniority && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-ink">
              <span>{formatLabel(filters.seniority)}</span>
              <button
                type="button"
                onClick={() => navigate({ seniority: undefined })}
                className="ml-0.5 rounded-full p-0.5 hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                aria-label={`Clear ${formatLabel(filters.seniority)} filter`}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}
          {filters.employmentType && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-ink">
              <span>{formatLabel(filters.employmentType)}</span>
              <button
                type="button"
                onClick={() => navigate({ employmentType: undefined })}
                className="ml-0.5 rounded-full p-0.5 hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                aria-label={`Clear ${formatLabel(filters.employmentType)} filter`}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}
          {filters.remote && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-ink">
              <span>Remote only</span>
              <button
                type="button"
                onClick={() => navigate({ remote: undefined })}
                className="ml-0.5 rounded-full p-0.5 hover:bg-surface-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                aria-label="Clear remote only filter"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-1 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={filters.remote === true}
            onChange={(event) =>
              navigate({ remote: event.target.checked ? true : undefined })
            }
            className={`h-4 w-4 rounded border border-ink-subtle bg-surface-1 text-accent-strong ${focusRing}`}
          />
          Remote only
        </label>

        <button
          type="button"
          onClick={clearFilters}
          disabled={!filtersActive && !queryDraft && !locationDraft}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
        >
          <X aria-hidden="true" className="h-4 w-4" />
          Clear filters
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        Filters apply automatically and update the address bar.
      </p>
    </form>
  )
}
