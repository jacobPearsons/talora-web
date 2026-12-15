'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  ShieldCheck,
  UserCheck,
  Users,
  Video,
} from 'lucide-react'
import { Alert, Badge, Breadcrumbs, Button, Skeleton, focusRing } from '@/components/ui'
import { formatEventDate } from '@/components/community/EventCard'
import { fetchCommunityEventBySlug, rsvpCommunityEvent } from '@/features/community/api'
import { useAuth } from '@/lib/auth-provider'
import { safeExternalHref } from '@/lib/images'

export default function EventDetailPage() {
  const router = useRouter()
  const params = useParams()
  const slug = typeof params?.slug === 'string' ? params.slug : ''
  const { user } = useAuth()

  const [isRsvpPending, setIsRsvpPending] = useState(false)
  const [rsvpError, setRsvpError] = useState<string | null>(null)

  const {
    data: event,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['community', 'events', slug],
    queryFn: () => fetchCommunityEventBySlug(slug),
    enabled: Boolean(slug),
  })

  async function handleToggleRsvp() {
    if (!user) {
      router.push(`/login?next=%2Fcommunity%2Fevents%2F${encodeURIComponent(slug)}`)
      return
    }
    if (!event) return

    const nextStatus = event.userRsvpStatus === 'GOING' ? 'CANCELLED' : 'GOING'
    setIsRsvpPending(true)
    setRsvpError(null)
    try {
      await rsvpCommunityEvent(event.id, { status: nextStatus })
      await refetch()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update RSVP status.'
      setRsvpError(msg)
    } finally {
      setIsRsvpPending(false)
    }
  }

  function downloadIcs() {
    if (!event) return
    const start = new Date(event.startDate).toISOString().replace(/-|:|\.\d+/g, '')
    const end = new Date(event.endDate).toISOString().replace(/-|:|\.\d+/g, '')
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Talora//Community Events//EN',
      'BEGIN:VEVENT',
      `UID:${event.id}@talora.local`,
      `DTSTAMP:${new Date().toISOString().replace(/-|:|\.\d+/g, '')}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
      `LOCATION:${event.location}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `${event.slug}.ics`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return (
      <div data-testid="event-detail-loading" className="space-y-6">
        <Skeleton className="h-5 w-32" />
        <div className="rounded-xl border border-hairline bg-surface-1 p-8 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="space-y-6">
        <Link
          href="/community/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to events</span>
        </Link>
        <Alert variant="error" title="Event not found">
          <p>This event does not exist or has been removed from the community calendar.</p>
          <div className="mt-3">
            <Link
              href="/community/events"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2 text-xs font-semibold text-canvas transition-colors hover:bg-ink/90"
            >
              Browse all events
            </Link>
          </div>
        </Alert>
      </div>
    )
  }

  const { month, day, time } = formatEventDate(event.startDate)
  const isAttending = event.userRsvpStatus === 'GOING'
  const attendees = event.rsvps?.filter((r) => r.status === 'GOING') || []
  const attendeesCount = event._count?.rsvps ?? attendees.length

  return (
    <div className="space-y-6">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Community', href: '/community' },
          { label: 'Events', href: '/community/events' },
          { label: event.title },
        ]}
      />

      {/* Back button */}
      <div>
        <Link
          href="/community/events"
          className={`inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-medium text-ink-muted transition-colors hover:text-ink ${focusRing}`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to events</span>
        </Link>
      </div>

      {rsvpError && (
        <Alert variant="error" title="RSVP update failed">
          <p>{rsvpError}</p>
        </Alert>
      )}

      {/* Main Event Card */}
      <article className="rounded-xl border border-hairline bg-surface-1 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-5">
            {/* Calendar Block */}
            <div
              aria-hidden="true"
              className="flex h-20 w-18 shrink-0 flex-col items-center justify-center rounded-xl border border-hairline bg-surface-2 text-center shadow-xs"
            >
              <span className="text-xs font-bold tracking-wider text-accent-strong">{month}</span>
              <span className="text-2xl font-bold text-ink">{day}</span>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {isAttending && (
                  <Badge variant="trust" className="flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>You&apos;re Attending</span>
                  </Badge>
                )}
                {event.capacity && (
                  <Badge variant="neutral">
                    Cap: {event.capacity}
                  </Badge>
                )}
                <span className="inline-flex items-center gap-1 rounded-pill bg-accent-strong/10 px-2.5 py-0.5 text-xs font-medium text-accent-strong">
                  <UserCheck className="h-3 w-3" aria-hidden="true" />
                  <span>{attendeesCount} RSVP{attendeesCount === 1 ? '' : 's'}</span>
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {event.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-accent-strong" aria-hidden="true" />
                  <span>{time}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-accent-strong" aria-hidden="true" />
                  <span>{event.location}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-accent-strong" aria-hidden="true" />
                  <span>{attendeesCount} attending</span>
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons: RSVP & Add to Calendar */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant={isAttending ? 'secondary' : 'primary'}
              disabled={isRsvpPending}
              onClick={handleToggleRsvp}
              className="flex items-center gap-2"
            >
              {isRsvpPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : isAttending ? (
                <span>Cancel RSVP</span>
              ) : (
                <span>I&apos;m Attending</span>
              )}
            </Button>

            <Button
              variant="secondary"
              onClick={downloadIcs}
              className="flex items-center gap-2"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Add to Calendar</span>
            </Button>
          </div>
        </div>

        {/* Virtual Meeting Link Banner (shown to attendees) */}
        {isAttending && safeExternalHref(event.meetingUrl) && (
          <div className="rounded-lg border border-trust/30 bg-trust/10 p-4 text-xs text-ink flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Video className="h-5 w-5 text-trust shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold text-trust">Virtual Meeting Link Available</p>
                <p className="text-ink-muted">Use this direct link to join the session when it begins.</p>
              </div>
            </div>
            <a
              href={safeExternalHref(event.meetingUrl) ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-md bg-trust px-4 py-2 text-xs font-semibold text-canvas hover:bg-trust/90 transition-colors shrink-0 ${focusRing}`}
            >
              <span>Join Meeting</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {/* Description & Agenda */}
        <div className="border-t border-hairline pt-6 space-y-3">
          <h2 className="text-base font-semibold text-ink">About this Gathering</h2>
          <div className="prose prose-neutral max-w-none text-ink text-sm leading-relaxed whitespace-pre-line">
            {event.description}
          </div>
        </div>

        {/* Host Bio Card */}
        <div className="rounded-lg border border-hairline bg-surface-2 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-trust" aria-hidden="true" />
            <span>Session Host & Moderation</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-strong text-sm font-bold text-canvas shadow-xs"
            >
              T
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Talora Community Engineering Staff</p>
              <p className="text-xs text-ink-muted">
                Facilitating high-signal technical peer exchanges, AMAs, and expert roundtables.
              </p>
            </div>
          </div>
        </div>

        {/* Attendees Section */}
        {attendees.length > 0 && (
          <div className="border-t border-hairline pt-6 space-y-3">
            <h2 className="text-sm font-semibold text-ink">
              Confirmed Attendees ({attendees.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {attendees.map((rsvp) => {
                const name = rsvp.user?.name || 'Community Member'
                const initial = (name.trim().charAt(0) || 'M').toUpperCase()
                return (
                  <div
                    key={rsvp.id}
                    title={name}
                    className="flex items-center gap-1.5 rounded-pill border border-hairline bg-surface-2 px-2.5 py-1 text-xs text-ink"
                  >
                    <div
                      aria-hidden="true"
                      className="flex h-4 w-4 items-center justify-center rounded-full bg-accent-strong text-[9px] font-bold text-canvas"
                    >
                      {initial}
                    </div>
                    <span>{name}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </article>
    </div>
  )
}
