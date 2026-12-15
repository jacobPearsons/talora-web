import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { EventCalendarView } from '../EventCalendarView'
import type { CommunityEvent } from '@/features/community/types'

const mockEvents: CommunityEvent[] = [
  {
    id: 'evt_1',
    title: 'High-Scale Distributed DB Architectures',
    slug: 'distributed-db-architectures',
    description: 'Deep dive into consensus and storage engines.',
    startDate: '2026-11-20T18:00:00Z',
    endDate: '2026-11-20T19:30:00Z',
    location: 'Virtual / Zoom',
    published: true,
    capacity: 100,
    rsvps: [],
    _count: { rsvps: 84 },
    createdAt: '2026-11-01T00:00:00Z',
    updatedAt: '2026-11-01T00:00:00Z',
  },
]

describe('EventCalendarView', () => {
  it('renders monthly calendar grid and displays scheduled events', () => {
    const onSelect = vi.fn()
    render(
      <EventCalendarView
        events={mockEvents}
        timezone="UTC"
        initialDate={new Date('2026-11-15T00:00:00Z')}
        onSelectEvent={onSelect}
      />,
    )

    expect(screen.getByRole('grid', { name: /community events calendar/i })).toBeInTheDocument()
    expect(screen.getByText('High-Scale Distributed DB Architectures')).toBeInTheDocument()

    const eventBtn = screen.getByText('High-Scale Distributed DB Architectures')
    fireEvent.click(eventBtn)
    expect(onSelect).toHaveBeenCalledWith(mockEvents[0])
  })

  it('navigates between months', () => {
    render(
      <EventCalendarView
        events={mockEvents}
        timezone="UTC"
        initialDate={new Date('2026-11-15T00:00:00Z')}
      />,
    )

    expect(screen.getByText(/November 2026/i)).toBeInTheDocument()

    const nextBtn = screen.getByRole('button', { name: /next month/i })
    fireEvent.click(nextBtn)

    expect(screen.getByText(/December 2026/i)).toBeInTheDocument()
  })
})
