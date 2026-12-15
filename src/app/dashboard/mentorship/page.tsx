'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Loader2,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { Alert, Badge, Button, EmptyState, Skeleton, Textarea } from '@/components/ui'
import {
  fetchMyMentorshipMatches,
  myMentorshipMatchesQueryKey,
  updateMentorshipMatch,
} from '@/features/community/api'
import { useAuth } from '@/lib/auth-provider'
import type { MentorshipStatus } from '@/features/community/types'

function formatDate(dateInput: string): string {
  try {
    return new Date(dateInput).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return dateInput
  }
}

function downloadMentorshipIcs(match: { id: string; mentor?: { name: string }; mentee?: { name: string }; goal: string; notes?: string | null }, currentUserName?: string) {
  const otherName = match.mentor?.name || match.mentee?.name || 'Mentorship Partner'
  const title = `Mentorship Session: ${otherName} & ${currentUserName || 'Talora Member'}`
  const description = `Talora Mentorship Sync\\nFocus: ${match.goal.replace(/\n/g, ' ')}\\nNotes: ${(match.notes || 'None').replace(/\n/g, ' ')}`
  const startTime = new Date(Date.now() + 24 * 60 * 60 * 1000)
  startTime.setMinutes(0, 0, 0)
  const endTime = new Date(startTime.getTime() + 45 * 60 * 1000)

  const formatUtc = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Talora//Mentorship//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:mentorship-${match.id}@talora.com`,
    `DTSTAMP:${formatUtc(new Date())}`,
    `DTSTART:${formatUtc(startTime)}`,
    `DTEND:${formatUtc(endTime)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ]

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `mentorship-${match.id}.ics`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function StatusBadge({ status }: { status: MentorshipStatus }) {
  switch (status) {
    case 'PENDING':
      return (
        <Badge variant="warning">
          <Clock className="mr-1 h-3 w-3" />
          Pending
        </Badge>
      )
    case 'ACCEPTED':
      return (
        <Badge variant="trust">
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Accepted
        </Badge>
      )
    case 'COMPLETED':
      return (
        <Badge variant="accent">
          <Check className="mr-1 h-3 w-3" />
          Completed
        </Badge>
      )
    case 'DECLINED':
      return (
        <Badge variant="neutral">
          <XCircle className="mr-1 h-3 w-3" />
          Declined
        </Badge>
      )
    default:
      return null
  }
}

export default function MentorshipDashboardPage() {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming')
  const [actionError, setActionError] = useState<string | null>(null)
  const [notesState, setNotesState] = useState<Record<string, string>>({})

  const {
    data: matchesData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: myMentorshipMatchesQueryKey,
    queryFn: fetchMyMentorshipMatches,
  })

  const matches = useMemo(() => matchesData ?? [], [matchesData])

  const incomingMatches = useMemo(
    () => matches.filter((m) => m.mentorId === user?.id),
    [matches, user?.id],
  )

  const outgoingMatches = useMemo(
    () => matches.filter((m) => m.menteeId === user?.id),
    [matches, user?.id],
  )

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      status,
      notes,
    }: {
      id: string
      status: MentorshipStatus
      notes?: string
    }) => updateMentorshipMatch(id, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: myMentorshipMatchesQueryKey })
      setActionError(null)
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : 'Failed to update mentorship status.'
      setActionError(message)
    },
  })

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-hairline pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink md:text-2xl">
            Mentorship Management
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track your 1-on-1 mentorship pairings, incoming mentee requests, and active guidance relationships.
          </p>
        </div>
        <Link
          href="/community/mentorship"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-hairline bg-surface-1 px-4 py-2 text-sm font-medium text-ink hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        >
          <Users className="mr-2 h-4 w-4" />
          Find Mentors
        </Link>
      </div>

      {actionError && (
        <Alert variant="error">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        </Alert>
      )}

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-hairline" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'incoming'}
          onClick={() => setActiveTab('incoming')}
          className={[
            'flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong',
            activeTab === 'incoming'
              ? 'border-ink text-ink font-semibold'
              : 'border-transparent text-ink-muted hover:border-hairline hover:text-ink',
          ].join(' ')}
        >
          <HeartHandshake className="h-4 w-4" />
          <span>Incoming Requests</span>
          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-ink-muted">
            {incomingMatches.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'outgoing'}
          onClick={() => setActiveTab('outgoing')}
          className={[
            'flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong',
            activeTab === 'outgoing'
              ? 'border-ink text-ink font-semibold'
              : 'border-transparent text-ink-muted hover:border-hairline hover:text-ink',
          ].join(' ')}
        >
          <Users className="h-4 w-4" />
          <span>My Mentors & Requests</span>
          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-ink-muted">
            {outgoingMatches.length}
          </span>
        </button>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-hairline bg-surface-1 p-5 space-y-3">
              <div className="flex justify-between items-center">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-20" />
              </div>
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-8 w-32" />
            </div>
          ))}
        </div>
      ) : error ? (
        <Alert variant="error">
          <div className="flex flex-col gap-2">
            <span>Failed to load mentorship pairings.</span>
            <div>
              <Button size="sm" variant="ghost" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          </div>
        </Alert>
      ) : activeTab === 'incoming' ? (
        incomingMatches.length === 0 ? (
          <EmptyState
            icon={HeartHandshake}
            title="No incoming mentorship requests"
            description="When community members request your mentorship, their requests will appear here for review."
            action={
              <Link
                href="/community/mentorship"
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-medium text-canvas hover:bg-ink/90 transition-colors"
              >
                Go to Mentorship Hub
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {incomingMatches.map((match) => (
              <div
                key={match.id}
                className="rounded-xl border border-hairline bg-surface-1 p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-ink">{match.mentee.name}</h3>
                      <StatusBadge status={match.status} />
                    </div>
                    {match.mentee.headline && (
                      <p className="text-xs text-ink-muted">{match.mentee.headline}</p>
                    )}
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      Requested on {formatDate(match.createdAt)}
                    </p>
                  </div>

                  {match.status === 'PENDING' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() =>
                          updateMutation.mutate({ id: match.id, status: 'ACCEPTED' })
                        }
                        disabled={updateMutation.isPending}
                      >
                        {updateMutation.isPending ? (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Check className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          updateMutation.mutate({ id: match.id, status: 'DECLINED' })
                        }
                        disabled={updateMutation.isPending}
                      >
                        <X className="mr-1.5 h-3.5 w-3.5" />
                        Decline
                      </Button>
                    </div>
                  )}

                  {match.status === 'ACCEPTED' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        updateMutation.mutate({ id: match.id, status: 'COMPLETED' })
                      }
                      disabled={updateMutation.isPending}
                    >
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-trust" />
                      Mark Completed
                    </Button>
                  )}
                </div>

                <div className="rounded-lg border border-hairline bg-surface-2 p-3.5">
                  <p className="text-xs font-medium text-ink">Mentee Goals & Request:</p>
                  <p className="mt-1 text-xs text-ink-muted whitespace-pre-wrap leading-relaxed">
                    {match.goal}
                  </p>
                </div>

                {match.status === 'ACCEPTED' && (
                  <div className="space-y-3 rounded-lg border border-hairline bg-surface-2 p-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-xs font-semibold text-ink">Session Notes & Action Items</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadMentorshipIcs(match, user?.name)}
                        className="inline-flex items-center gap-1.5 text-xs text-accent-strong"
                      >
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download .ics Calendar Invite</span>
                      </Button>
                    </div>

                    <Textarea
                      label="Session Notes"
                      placeholder="Log session notes, mutual goals, and next action items..."
                      value={notesState[match.id] !== undefined ? notesState[match.id] : (match.notes ?? '')}
                      onChange={(e) =>
                        setNotesState((prev) => ({ ...prev, [match.id]: e.target.value }))
                      }
                      rows={3}
                    />

                    <div className="flex justify-end">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={updateMutation.isPending}
                        onClick={() =>
                          updateMutation.mutate({
                            id: match.id,
                            status: match.status,
                            notes: notesState[match.id] ?? match.notes ?? '',
                          })
                        }
                      >
                        Save session notes
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : outgoingMatches.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No mentorship requests yet"
          description="Browse senior practitioners and leaders on the Mentorship Hub to request dedicated 1-on-1 guidance."
          action={
            <Link
              href="/community/mentorship"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-medium text-canvas hover:bg-ink/90 transition-colors"
            >
              Discover Mentors
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {outgoingMatches.map((match) => (
            <div
              key={match.id}
              className="rounded-xl border border-hairline bg-surface-1 p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-ink">{match.mentor.name}</h3>
                    <StatusBadge status={match.status} />
                  </div>
                  {match.mentor.headline && (
                    <p className="text-xs text-ink-muted">{match.mentor.headline}</p>
                  )}
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    Submitted on {formatDate(match.createdAt)}
                  </p>
                </div>

                {match.status === 'ACCEPTED' && (
                  <Badge variant="trust">
                    Pairing Active
                  </Badge>
                )}
              </div>

              <div className="rounded-lg border border-hairline bg-surface-2 p-3.5">
                <p className="text-xs font-medium text-ink">Your Requested Focus:</p>
                <p className="mt-1 text-xs text-ink-muted whitespace-pre-wrap leading-relaxed">
                  {match.goal}
                </p>
              </div>

              {match.status === 'ACCEPTED' && (
                <div className="rounded-md bg-trust/10 p-3 text-xs text-trust">
                  Your mentorship request was accepted! Keep an eye on your email for direct
                  scheduling and session coordination from your mentor.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
