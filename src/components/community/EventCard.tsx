import Link from 'next/link'
import { CheckCircle2, Clock, MapPin, Users } from 'lucide-react'
import { Badge, focusRing } from '@/components/ui'
import type { CommunityEvent } from '@/features/community/types'

export interface EventCardProps {
  event: CommunityEvent
  timezone?: string
}

export function formatEventDate(
  dateString: string,
  timeZone?: string,
): { month: string; day: string; time: string } {
  try {
    const d = new Date(dateString)
    const tzOption = timeZone ? { timeZone } : {}
    const month = d.toLocaleDateString('en-US', { month: 'short', ...tzOption }).toUpperCase()
    const day = d.toLocaleDateString('en-US', { day: 'numeric', ...tzOption })
    const time = d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      ...tzOption,
    })
    return { month, day, time }
  } catch {
    return { month: 'TBD', day: '--', time: '' }
  }
}

export function EventCard({ event, timezone }: EventCardProps) {
  const { month, day, time } = formatEventDate(event.startDate, timezone)
  const isAttending = event.userRsvpStatus === 'GOING'
  const attendeesCount =
    event._count?.rsvps ?? event.rsvps?.filter((r) => r.status === 'GOING').length ?? 0

  return (
    <article
      data-testid={`event-card-${event.id}`}
      className="flex flex-col justify-between rounded-xl border border-hairline bg-surface-1 p-6 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-short motion-reduce:transform-none"
    >
      <div>
        <div className="flex items-start gap-4">
          {/* Calendar Day Pill */}
          <div
            aria-hidden="true"
            className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-hairline bg-surface-2 text-center shadow-xs"
          >
            <span className="text-[10px] font-bold tracking-wider text-accent-strong">{month}</span>
            <span className="text-xl font-bold text-ink">{day}</span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {isAttending && (
                <Badge variant="trust" className="flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>Attending</span>
                </Badge>
              )}
              {event.capacity && <Badge variant="neutral">Cap: {event.capacity}</Badge>}
            </div>

            <h2 className="mt-1 truncate text-lg font-semibold text-ink hover:text-accent-strong">
              <Link
                href={`/community/events/${event.slug}`}
                className={`rounded-sm ${focusRing}`}
              >
                {event.title}
              </Link>
            </h2>

            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{time}</span>
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{event.location}</span>
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 line-clamp-2 text-sm text-ink-muted leading-relaxed">
          {event.description}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 text-xs text-ink-muted">
        <div className="flex items-center gap-1.5 text-ink-muted">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {attendeesCount} {attendeesCount === 1 ? 'attendee' : 'attendees'}
          </span>
        </div>

        <Link
          href={`/community/events/${event.slug}`}
          className={`inline-flex min-h-11 items-center justify-center rounded-md bg-surface-2 px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-hairline ${focusRing}`}
        >
          View & RSVP
        </Link>
      </div>
    </article>
  )
}
