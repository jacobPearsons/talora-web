'use client'

import dynamic from 'next/dynamic'
import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Inbox, RotateCcw, Search } from 'lucide-react'
import { Alert, Button, EmptyState, ModalLoadingFallback, Skeleton, focusRing } from '@/components/ui'
import { InquiryStatusBadge } from '@/components/admin/InquiryStatusBadge'
import { fetchAdminInquiries } from '@/features/admin/api'
import type { EmployerInquiry, InquiryStatus } from '@/features/admin/types'

const InquiryDetailDrawer = dynamic(
  () => import('@/components/admin/InquiryDetailDrawer').then((mod) => mod.InquiryDetailDrawer),
  { ssr: false, loading: () => <ModalLoadingFallback /> },
)

type StatusFilter = 'ALL' | InquiryStatus

const STATUS_TABS: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'New', value: 'NEW' },
  { label: 'Contacted', value: 'CONTACTED' },
  { label: 'Qualified', value: 'QUALIFIED' },
  { label: 'Converted', value: 'CONVERTED' },
  { label: 'Declined', value: 'DECLINED' },
]

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export default function AdminInquiriesPage() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedInquiry, setSelectedInquiry] = useState<EmployerInquiry | null>(null)

  const {
    data: inquiries = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin-inquiries', statusFilter],
    queryFn: () =>
      fetchAdminInquiries(
        statusFilter === 'ALL' ? undefined : { status: statusFilter },
      ),
  })

  const filteredInquiries = useMemo(() => {
    if (!searchQuery.trim()) return inquiries
    const query = searchQuery.toLowerCase().trim()
    return inquiries.filter(
      (item) =>
        item.companyName.toLowerCase().includes(query) ||
        item.contactName.toLowerCase().includes(query) ||
        item.contactEmail.toLowerCase().includes(query),
    )
  }, [inquiries, searchQuery])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Employer Inquiries
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Review, qualify, and convert inbound employer partnership requests into CRM employers.
        </p>
      </div>

      {/* Controls: Status tabs + Search bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Status filter buttons */}
        <div className="space-y-1.5">
          <div
            role="group"
            aria-label="Filter inquiries by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_TABS.map((filter) => {
              const isActive = statusFilter === filter.value
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`inline-flex min-h-11 items-center rounded-pill px-3 py-1.5 text-xs font-medium transition-colors ${focusRing} ${
                    isActive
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
            {filteredInquiries.length} inquir{filteredInquiries.length === 1 ? 'y' : 'ies'} shown
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-72">
          <label htmlFor="inquiry-search-input" className="sr-only">
            Search inquiries
          </label>
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-ink-muted">
            <Search className="h-4 w-4" aria-hidden="true" />
          </div>
          <input
            id="inquiry-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, contact, or email..."
            className="w-full rounded-md border border-hairline bg-surface-1 py-1.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          />
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-hairline bg-surface-1 p-4 space-y-4">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-6 w-1/6" />
            </div>
            <div className="space-y-3 pt-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        </div>
      ) : isError ? (
        <Alert variant="error" title="Failed to load employer inquiries">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p>
              {error instanceof Error
                ? error.message
                : 'An unexpected error occurred while loading inquiries.'}
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Try again
            </Button>
          </div>
        </Alert>
      ) : filteredInquiries.length === 0 ? (
        searchQuery || statusFilter !== 'ALL' ? (
          <EmptyState
            icon={Inbox}
            title="No matching inquiries"
            description="No inquiries matched your current filter and search criteria."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearchQuery('')
                  setStatusFilter('ALL')
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Inbox}
            title="No employer inquiries yet"
            description="When prospective employers submit partnership inquiries on the platform, they will appear here for review and triage."
          />
        )
      ) : (
        <div className="overflow-x-auto rounded-lg border border-hairline bg-surface-1 shadow-xs">
          <table className="w-full text-left text-sm text-ink">
            <thead className="border-b border-hairline bg-surface-2/60 text-xs font-medium uppercase tracking-wider text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Company
                </th>
                <th scope="col" className="px-4 py-3">
                  Contact
                </th>
                <th scope="col" className="px-4 py-3">
                  Role
                </th>
                <th scope="col" className="px-4 py-3">
                  Date
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filteredInquiries.map((inquiry) => (
                <tr
                  key={inquiry.id}
                  className="transition-colors hover:bg-surface-2/40"
                >
                  <td className="px-4 py-3.5 font-medium text-ink">
                    <div className="font-semibold text-ink">{inquiry.companyName}</div>
                    {inquiry.website && (
                      <span className="text-xs text-ink-muted">{inquiry.website}</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-ink">{inquiry.contactName}</div>
                    <div className="text-xs text-ink-muted">{inquiry.contactEmail}</div>
                  </td>
                  <td className="px-4 py-3.5 text-ink-muted">
                    {inquiry.roleTitle || '—'}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs text-ink-muted">
                    {formatDate(inquiry.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <InquiryStatusBadge status={inquiry.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedInquiry(inquiry)}
                      aria-label={`Inspect inquiry from ${inquiry.companyName}`}
                    >
                      Inspect
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Drawer */}
      {selectedInquiry && (
        <InquiryDetailDrawer
          isOpen
          inquiry={selectedInquiry}
          onClose={() => setSelectedInquiry(null)}
          onUpdated={(updated) => {
            setSelectedInquiry(updated)
            queryClient.invalidateQueries({ queryKey: ['admin-inquiries'] })
          }}
          onConverted={() => {
            queryClient.invalidateQueries({ queryKey: ['admin-inquiries'] })
            queryClient.invalidateQueries({ queryKey: ['admin-employers'] })
          }}
        />
      )}
    </div>
  )
}
