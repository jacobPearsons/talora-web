import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import CommunityEventsPage from '../page'
import EventDetailPage from '../[slug]/page'
import * as communityApi from '@/features/community/api'
import * as authProvider from '@/lib/auth-provider'
import type { CommunityEvent } from '@/features/community/types'

vi.mock('@/features/community/api', () => ({
  fetchCommunityEvents: vi.fn(),
  fetchCommunityEventBySlug: vi.fn(),
  createCommunityEvent: vi.fn(),
  rsvpCommunityEvent: vi.fn(),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useParams: () => ({ slug: 'technical-hiring-ama' }),
  usePathname: () => '/community/events',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}))

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockEvents: CommunityEvent[] = [
  {
    id: 'evt-1',
    slug: 'technical-hiring-ama',
    title: 'AMA: Technical Hiring with Atlas Health Founders',
    description: 'Direct live Q&A with engineering leaders about distributed team hiring and architectural vetting.',
    location: 'Virtual / Zoom',
    meetingUrl: 'https://zoom.us/j/123456789',
    startDate: '2026-12-15T18:00:00Z',
    endDate: '2026-12-15T19:30:00Z',
    capacity: 50,
    published: true,
    userRsvpStatus: 'GOING',
    rsvps: [
      {
        id: 'rsvp-1',
        eventId: 'evt-1',
        userId: 'user-1',
        user: { id: 'user-1', name: 'Elena Rostova' },
        status: 'GOING',
        createdAt: '2026-11-01T00:00:00Z',
        updatedAt: '2026-11-01T00:00:00Z',
      },
    ],
    _count: { rsvps: 1 },
    createdAt: '2026-11-01T00:00:00Z',
    updatedAt: '2026-11-01T00:00:00Z',
  },
  {
    id: 'evt-2',
    slug: 'rust-for-backend-scale',
    title: 'Workshop: Writing Idiomatic Rust for High-Load Services',
    description: 'Hands-on live coding workshop covering async channels and memory profiling.',
    location: 'Virtual / Google Meet',
    meetingUrl: 'https://meet.google.com/xyz',
    startDate: '2026-12-20T17:00:00Z',
    endDate: '2026-12-20T18:30:00Z',
    capacity: 30,
    published: true,
    userRsvpStatus: null,
    rsvps: [],
    _count: { rsvps: 0 },
    createdAt: '2026-11-02T00:00:00Z',
    updatedAt: '2026-11-02T00:00:00Z',
  },
]

describe('Community Events Overview', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: { id: 'user-1', email: 'seeker@talora.local', role: 'seeker', name: 'Elena Rostova' },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(communityApi.fetchCommunityEvents).mockResolvedValue(mockEvents)
  })

  it('renders upcoming events list with dates, titles, and attendee counts', async () => {
    renderWithClient(<CommunityEventsPage />)

    await waitFor(() => {
      expect(
        screen.getByText('AMA: Technical Hiring with Atlas Health Founders'),
      ).toBeInTheDocument()
      expect(
        screen.getByText('Workshop: Writing Idiomatic Rust for High-Load Services'),
      ).toBeInTheDocument()
    })

    expect(screen.getByText('Virtual / Zoom')).toBeInTheDocument()
    expect(screen.getByText('1 attendee')).toBeInTheDocument()
    expect(screen.getByText('0 attendees')).toBeInTheDocument()
    expect(screen.getByText('Attending')).toBeInTheDocument()
  })

  it('switches between upcoming events and past gatherings tabs', async () => {
    renderWithClient(<CommunityEventsPage />)

    await waitFor(() => {
      expect(
        screen.getByText('AMA: Technical Hiring with Atlas Health Founders'),
      ).toBeInTheDocument()
    })

    const pastTab = screen.getByRole('button', { name: /past gatherings/i })
    fireEvent.click(pastTab)

    expect(communityApi.fetchCommunityEvents).toHaveBeenCalledWith(false)
  })

  it('toggles between grid and calendar views and changes timezone', async () => {
    renderWithClient(<CommunityEventsPage />)

    await waitFor(() => {
      expect(
        screen.getByText('AMA: Technical Hiring with Atlas Health Founders'),
      ).toBeInTheDocument()
    })

    // Click Calendar view button
    const calendarBtn = screen.getByRole('button', { name: /calendar view/i })
    fireEvent.click(calendarBtn)

    expect(screen.getByRole('grid', { name: /community events calendar/i })).toBeInTheDocument()

    // Change timezone
    const tzSelect = screen.getByRole('combobox', { name: /select event timezone/i })
    fireEvent.change(tzSelect, { target: { value: 'Europe/London' } })
    expect(screen.getByText(/Timezone: Europe\/London/i)).toBeInTheDocument()

    // Toggle back to Grid
    const gridBtn = screen.getByRole('button', { name: /grid view/i })
    fireEvent.click(gridBtn)

    expect(screen.getByText('1 attendee')).toBeInTheDocument()
  })

  it('allows staff users to view Schedule Event button and open composer', async () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: { id: 'admin-1', email: 'admin@talora.local', role: 'admin', name: 'Admin Staff' },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })

    renderWithClient(<CommunityEventsPage />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /schedule event/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /schedule event/i }))

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/schedule community event/i)).toBeInTheDocument()
  })

  it('reformats grid event card times when timezone changes and exposes aria-pressed', async () => {
    renderWithClient(<CommunityEventsPage />)

    await waitFor(() => {
      expect(
        screen.getByText('AMA: Technical Hiring with Atlas Health Founders'),
      ).toBeInTheDocument()
    })

    const upcomingBtn = screen.getByRole('button', { name: /upcoming events/i })
    expect(upcomingBtn).toHaveAttribute('aria-pressed', 'true')
    const gridBtn = screen.getByRole('button', { name: /grid view/i })
    expect(gridBtn).toHaveAttribute('aria-pressed', 'true')

    // Event 1 starts at 2026-12-15T18:00:00Z -> in America/New_York (EST UTC-5), that is 1:00 PM
    const tzSelect = screen.getByRole('combobox', { name: /select event timezone/i })
    fireEvent.change(tzSelect, { target: { value: 'America/New_York' } })

    expect(screen.getByText(/1:00 PM/)).toBeInTheDocument()
  })
})

describe('Community Event Detail Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: { id: 'user-1', email: 'seeker@talora.local', role: 'seeker', name: 'Elena Rostova' },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(communityApi.fetchCommunityEventBySlug).mockResolvedValue(mockEvents[0])
    vi.mocked(communityApi.rsvpCommunityEvent).mockResolvedValue({
      id: 'rsvp-1',
      eventId: 'evt-1',
      userId: 'user-1',
      status: 'CANCELLED',
      createdAt: '2026-11-01T00:00:00Z',
      updatedAt: '2026-11-01T00:00:00Z',
    })
  })

  it('renders detailed event information, agenda, and confirmed attendees', async () => {
    renderWithClient(<EventDetailPage />)

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: 'AMA: Technical Hiring with Atlas Health Founders' }),
      ).toBeInTheDocument()
    })

    expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument()
    expect(
      screen.getByText(/Direct live Q&A with engineering leaders about distributed team hiring/i),
    ).toBeInTheDocument()
    expect(screen.getByText("You're Attending")).toBeInTheDocument()
    expect(screen.getByText(/Virtual Meeting Link Available/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add to calendar/i })).toBeInTheDocument()
    expect(screen.getByText(/Session Host & Moderation/i)).toBeInTheDocument()
    expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
  })

  it('toggles RSVP status when clicking Cancel RSVP', async () => {
    renderWithClient(<EventDetailPage />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /cancel rsvp/i })).toBeInTheDocument()
    })

    const cancelRsvpBtn = screen.getByRole('button', { name: /cancel rsvp/i })
    fireEvent.click(cancelRsvpBtn)

    await waitFor(() => {
      expect(communityApi.rsvpCommunityEvent).toHaveBeenCalledWith('evt-1', {
        status: 'CANCELLED',
      })
    })
  })
})
