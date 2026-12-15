'use client'

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock, Users } from 'lucide-react'
import type { CommunityEvent } from '@/features/community/types'

export interface EventCalendarViewProps {
  events: CommunityEvent[]
  timezone?: string
  initialDate?: Date
  onSelectEvent?: (event: CommunityEvent) => void
}

const WEEKDAYS = [
  { short: 'Sun', full: 'Sunday' },
  { short: 'Mon', full: 'Monday' },
  { short: 'Tue', full: 'Tuesday' },
  { short: 'Wed', full: 'Wednesday' },
  { short: 'Thu', full: 'Thursday' },
  { short: 'Fri', full: 'Friday' },
  { short: 'Sat', full: 'Saturday' },
]

export function EventCalendarView({
  events,
  timezone = 'UTC',
  initialDate,
  onSelectEvent,
}: EventCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState<Date>(() => initialDate || new Date())

  const year = currentDate.getUTCFullYear()
  const month = currentDate.getUTCMonth()

  const monthName = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: timezone,
    }).format(currentDate)
  }, [currentDate, timezone])

  function handlePrevMonth() {
    setCurrentDate((prev) => new Date(Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth() - 1, 1)))
  }

  function handleNextMonth() {
    setCurrentDate((prev) => new Date(Date.UTC(prev.getUTCFullYear(), prev.getUTCMonth() + 1, 1)))
  }

  // Map events to date key "YYYY-MM-DD" in the selected timezone
  const eventsByDate = useMemo(() => {
    const map = new Map<string, CommunityEvent[]>()
    for (const evt of events) {
      try {
        const d = new Date(evt.startDate)
        const dateKey = new Intl.DateTimeFormat('en-CA', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          timeZone: timezone,
        }).format(d) // Returns YYYY-MM-DD
        const list = map.get(dateKey) || []
        list.push(evt)
        map.set(dateKey, list)
      } catch {
        // Fallback to UTC if timezone is invalid
        const d = new Date(evt.startDate)
        const dateKey = d.toISOString().split('T')[0]
        const list = map.get(dateKey) || []
        list.push(evt)
        map.set(dateKey, list)
      }
    }
    return map
  }, [events, timezone])

  // Compute calendar days
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(Date.UTC(year, month, 1)).getUTCDay()
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
    const daysInPrevMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()

    const days: {
      dayNumber: number
      dateKey: string
      isCurrentMonth: boolean
    }[] = []

    // Previous month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i
      const prevMonth = month === 0 ? 11 : month - 1
      const prevYear = month === 0 ? year - 1 : year
      const dateKey = `${prevYear}-${String(prevMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
      days.push({ dayNumber: dayNum, dateKey, isCurrentMonth: false })
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
      days.push({ dayNumber: i, dateKey, isCurrentMonth: true })
    }

    // Next month padding to complete 35 or 42 cells
    const remaining = (7 - (days.length % 7)) % 7
    for (let i = 1; i <= remaining; i++) {
      const nextMonth = month === 11 ? 0 : month + 1
      const nextYear = month === 11 ? year + 1 : year
      const dateKey = `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`
      days.push({ dayNumber: i, dateKey, isCurrentMonth: false })
    }

    return days
  }, [year, month])

  return (
    <div className="space-y-4 rounded-xl border border-hairline bg-surface-1 p-4 sm:p-6">
      {/* Month Navigation Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-hairline pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">{monthName}</h2>
          <p className="text-xs text-ink-muted">Timezone: {timezone}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-hairline bg-surface-2 text-ink transition-colors hover:bg-hairline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-md border border-hairline bg-surface-2 text-ink transition-colors hover:bg-hairline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Monthly Calendar Grid */}
      <div
        role="grid"
        aria-label="Community events calendar"
        className="grid grid-cols-7 gap-px rounded-lg border border-hairline bg-hairline overflow-hidden"
      >
        {/* Day-of-week Headers */}
        {WEEKDAYS.map((wd) => (
          <div
            key={wd.short}
            role="columnheader"
            aria-label={wd.full}
            className="bg-surface-2 p-2 text-center text-xs font-semibold text-ink-muted"
          >
            <span className="hidden sm:inline">{wd.full}</span>
            <span className="sm:hidden">{wd.short}</span>
          </div>
        ))}

        {/* Days Cells */}
        {calendarDays.map((cell) => {
          const dayEvents = eventsByDate.get(cell.dateKey) || []
          return (
            <div
              key={cell.dateKey}
              role="gridcell"
              tabIndex={0}
              aria-label={`${cell.dateKey}, ${dayEvents.length} events`}
              className={[
                'min-h-24 p-2 transition-colors flex flex-col justify-between',
                cell.isCurrentMonth ? 'bg-surface-1' : 'bg-surface-2/40 text-ink-muted',
              ].join(' ')}
            >
              <div className="flex items-center justify-between">
                <span
                  className={[
                    'text-xs font-semibold',
                    cell.isCurrentMonth ? 'text-ink' : 'text-ink-muted',
                  ].join(' ')}
                >
                  {cell.dayNumber}
                </span>
                {dayEvents.length > 0 && (
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-accent-strong/15 text-[10px] font-bold text-accent-strong">
                    {dayEvents.length}
                  </span>
                )}
              </div>

              {/* Events in cell */}
              <div className="mt-1 space-y-1">
                {dayEvents.map((evt) => (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => onSelectEvent?.(evt)}
                    className="w-full text-left rounded border border-hairline bg-surface-2 px-1.5 py-1 text-xs transition-colors hover:border-accent-strong hover:bg-surface-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-strong group"
                  >
                    <p className="truncate font-medium text-ink group-hover:text-accent-strong">
                      {evt.title}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-ink-muted">
                      <span className="flex items-center gap-0.5">
                        <Clock className="h-2.5 w-2.5" />
                        <span>
                          {new Intl.DateTimeFormat('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            timeZone: timezone,
                          }).format(new Date(evt.startDate))}
                        </span>
                      </span>
                      {Boolean(evt._count?.rsvps || evt.rsvps?.length) && (
                        <span className="flex items-center gap-0.5">
                          <Users className="h-2.5 w-2.5" />
                          <span>{evt._count?.rsvps || evt.rsvps?.length}</span>
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
