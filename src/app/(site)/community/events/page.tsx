'use client'

import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Calendar as CalendarIcon, Grid, Globe, Plus } from 'lucide-react'
import { Alert, Button, EmptyState, ModalLoadingFallback, Skeleton, focusRing } from '@/components/ui'
import { EventCard } from '@/components/community/EventCard'
import { EventCalendarView } from '@/components/community/EventCalendarView'
import { fetchCommunityEvents } from '@/features/community/api'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'

const CreateEventModal = dynamic(
  () => import('@/components/community/CreateEventModal').then((mod) => mod.CreateEventModal),
  { ssr: false, loading: () => <ModalLoadingFallback /> },
)

const TIMEZONES = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'New York (ET)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (PT)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'Europe/Berlin', label: 'Berlin (CET)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
]

export default function CommunityEventsPage() {
  const router = useRouter()
  const { user } = useAuth()
  const isStaff = canMutateContent(user?.role)

  const [upcomingFilter, setUpcomingFilter] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'calendar'>('grid')
  const [selectedTimezone, setSelectedTimezone] = useState<string>('UTC')
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const {
    data: eventsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['community', 'events', upcomingFilter],
    queryFn: () => fetchCommunityEvents(upcomingFilter),
  })

  const events = useMemo(() => eventsData || [], [eventsData])

  return (
    <div className="space-y-8">
      {/* Header action bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 border-b border-hairline pb-2 sm:border-0 sm:pb-0">
          <button
            type="button"
            aria-pressed={upcomingFilter}
            onClick={() => setUpcomingFilter(true)}
            className={[
              'inline-flex min-h-11 items-center rounded-pill px-4 py-2 text-xs font-medium transition-colors',
              focusRing,
              upcomingFilter
                ? 'bg-ink text-canvas font-semibold'
                : 'bg-surface-1 text-ink-muted hover:bg-surface-2 hover:text-ink border border-hairline',
            ].join(' ')}
          >
            Upcoming Events
          </button>
          <button
            type="button"
            aria-pressed={!upcomingFilter}
            onClick={() => setUpcomingFilter(false)}
            className={[
              'inline-flex min-h-11 items-center rounded-pill px-4 py-2 text-xs font-medium transition-colors',
              focusRing,
              !upcomingFilter
                ? 'bg-ink text-canvas font-semibold'
                : 'bg-surface-1 text-ink-muted hover:bg-surface-2 hover:text-ink border border-hairline',
            ].join(' ')}
          >
            Past Gatherings
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* View mode toggle (Grid vs Calendar) */}
          <div
            role="group"
            aria-label="Event display view mode"
            className="flex items-center rounded-lg border border-hairline bg-surface-1 p-0.5"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={[
                'flex min-h-11 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                focusRing,
                viewMode === 'grid'
                  ? 'bg-surface-2 text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink',
              ].join(' ')}
            >
              <Grid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'calendar'}
              onClick={() => setViewMode('calendar')}
              aria-label="Calendar view"
              className={[
                'flex min-h-11 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                focusRing,
                viewMode === 'calendar'
                  ? 'bg-surface-2 text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink',
              ].join(' ')}
            >
              <CalendarIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Calendar</span>
            </button>
          </div>

          {/* Timezone Selector */}
          <div className="flex items-center gap-1.5">
            <Globe className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <select
              aria-label="Select event timezone"
              value={selectedTimezone}
              onChange={(e) => setSelectedTimezone(e.target.value)}
              className={`min-h-11 rounded-md border border-hairline bg-surface-1 py-2 px-3 text-xs text-ink ${focusRing}`}
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>

          {isStaff && (
            <Button
              variant="primary"
              onClick={() => setIsCreateOpen(true)}
              className="shrink-0 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Schedule Event</span>
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div data-testid="events-loading" className="grid gap-6 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-hairline bg-surface-1 p-6 space-y-4">
              <div className="flex gap-4">
                <Skeleton className="h-16 w-14 rounded-lg" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </div>
              <Skeleton className="h-12 w-full" />
              <div className="flex justify-between pt-4 border-t border-hairline">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <Alert variant="error" title="Events currently unavailable">
          <p>We could not load community events. Please try again.</p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        </Alert>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarIcon}
          title={upcomingFilter ? 'No upcoming events scheduled' : 'No past events found'}
          description={
            upcomingFilter
              ? 'Check back soon for new AMAs, tech workshops, and community coffee chats.'
              : 'Past event archives will appear here once sessions conclude.'
          }
          action={
            isStaff ? (
              <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
                Schedule an Event
              </Button>
            ) : undefined
          }
        />
      ) : viewMode === 'calendar' ? (
        <EventCalendarView
          events={events}
          timezone={selectedTimezone}
          onSelectEvent={(evt) => router.push(`/community/events/${evt.slug}`)}
        />
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-ink-muted" aria-live="polite">
            <span>
              Showing {events.length} {events.length === 1 ? 'event' : 'events'} ({selectedTimezone})
            </span>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {events.map((event) => (
              <EventCard key={event.id} event={event} timezone={selectedTimezone} />
            ))}
          </div>
        </div>
      )}

      {/* Staff Event Modal */}
      {isStaff && isCreateOpen && (
        <CreateEventModal
          isOpen
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => {
            refetch()
          }}
        />
      )}
    </div>
  )
}
