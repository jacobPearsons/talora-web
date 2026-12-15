'use client'

import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react'
import { Alert, Badge, Button, Card, EmptyState, Skeleton, focusRing } from '@/components/ui'
import { AuditExportButton } from '@/components/admin/AuditExportButton'
import { fetchAuditEvents } from '@/features/admin/api'

export type AuditCategory = 'ALL' | 'VERIFICATION' | 'SECURITY' | 'JOBS' | 'ROLES'

const CATEGORY_TABS: { label: string; value: AuditCategory }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Verification', value: 'VERIFICATION' },
  { label: 'Security', value: 'SECURITY' },
  { label: 'Jobs', value: 'JOBS' },
  { label: 'Roles', value: 'ROLES' },
]

function matchesCategory(action: string, category: AuditCategory): boolean {
  if (category === 'ALL') return true
  const a = action.toLowerCase()
  switch (category) {
    case 'VERIFICATION':
      return (
        a.includes('verify') ||
        a.includes('decline') ||
        a.includes('vetting') ||
        a.includes('checklist')
      )
    case 'SECURITY':
      return (
        a.includes('auth') ||
        a.includes('login') ||
        a.includes('security') ||
        a.includes('password') ||
        a.includes('session')
      )
    case 'JOBS':
      return a.includes('job')
    case 'ROLES':
      return a.includes('role') || a.includes('permission') || a.includes('user')
    default:
      return true
  }
}

export default function AdminAuditPage() {
  const [category, setCategory] = useState<AuditCategory>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  const {
    data: events = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'audit-events'],
    queryFn: () => fetchAuditEvents({ take: 50 }),
  })

  const filteredEvents = useMemo(() => {
    let result = events
    if (category !== 'ALL') {
      result = result.filter((ev) => matchesCategory(ev.action, category))
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter(
        (ev) =>
          ev.action.toLowerCase().includes(q) ||
          ev.resource.toLowerCase().includes(q) ||
          (ev.actorId && ev.actorId.toLowerCase().includes(q)) ||
          (ev.User?.name && ev.User.name.toLowerCase().includes(q)) ||
          (ev.User?.email && ev.User.email.toLowerCase().includes(q)),
      )
    }
    return result
  }, [events, category, searchQuery])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Security & Curation Audit Log</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Immutable event log of all administrative actions, verification transitions, and role modifications.
          </p>
        </div>
        <AuditExportButton events={filteredEvents} filename="talora-audit-export.csv" />
      </div>

      {/* Controls: Category tabs + Search bar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Category filter buttons */}
          <div className="space-y-1.5">
            <div
              role="group"
              aria-label="Audit action category filter"
              className="flex flex-wrap items-center gap-1.5"
            >
              {CATEGORY_TABS.map((filter) => {
                const active = category === filter.value
                return (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(filter.value)}
                    className={`inline-flex min-h-11 items-center rounded-pill px-3 py-1.5 text-xs font-medium transition-colors ${focusRing} ${
                      active
                        ? 'bg-ink text-canvas font-semibold'
                        : 'bg-surface-2 text-ink-muted hover:bg-hairline hover:text-ink'
                    }`}
                  >
                    {filter.label}
                  </button>
                )
              })}
            </div>
            <p aria-live="polite" className="text-xs text-ink-muted">
              {filteredEvents.length} event{filteredEvents.length === 1 ? '' : 's'} shown
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Filter by action, resource, or actor..."
              aria-label="Filter audit events"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-hairline bg-surface-1 py-1.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            />
          </div>
        </div>
      </Card>

      {/* Content Area */}
      {isLoading ? (
        <Card className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </Card>
      ) : isError ? (
        <Alert variant="error" title="Failed to load audit events">
          <div className="mt-2 flex items-center justify-between">
            <p className="text-sm">
              {error instanceof Error ? error.message : 'An unexpected error occurred.'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        </Alert>
      ) : filteredEvents.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={<ShieldAlert className="h-10 w-10 text-ink-muted" />}
            title={searchQuery ? 'No matching audit events' : 'No audit events found'}
            description={
              searchQuery
                ? `No events matched "${searchQuery}".`
                : 'Security and administrative mutations will record here in real-time.'
            }
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-ink">
              <thead className="border-b border-hairline bg-surface-2 text-xs font-semibold text-ink-muted">
                <tr>
                  <th scope="col" className="px-5 py-3">Timestamp</th>
                  <th scope="col" className="px-5 py-3">Action</th>
                  <th scope="col" className="px-5 py-3">Resource</th>
                  <th scope="col" className="px-5 py-3">Actor</th>
                  <th scope="col" className="px-5 py-3">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline font-mono text-xs">
                {filteredEvents.map((ev) => {
                  const actorDisplay = ev.User
                    ? `${ev.User.name} (${ev.User.email})`
                    : ev.actorId || 'System'

                  const metaStr =
                    ev.metadata && Object.keys(ev.metadata).length > 0
                      ? JSON.stringify(ev.metadata)
                      : '—'

                  return (
                    <tr key={ev.id} className="hover:bg-surface-2/40 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap text-ink-muted font-sans text-xs">
                        {new Date(ev.createdAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="accent" className="font-mono text-[11px]">
                          {ev.action}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-ink">
                        <span>{ev.resource}</span>
                        {ev.resourceId && (
                          <span className="text-ink-muted ml-1">({ev.resourceId})</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-sans text-xs text-ink-muted">
                        {actorDisplay}
                      </td>
                      <td className="px-5 py-3.5 max-w-xs truncate text-ink-muted" title={metaStr}>
                        {metaStr}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
