import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import MentorshipHubPage from '../page'
import MentorshipDashboardPage from '@/app/dashboard/mentorship/page'
import * as communityApi from '@/features/community/api'
import * as authProvider from '@/lib/auth-provider'
import type { MentorshipMatch, MentorUser } from '@/features/community/types'

vi.mock('@/features/community/api', () => ({
  communityMentorsQueryKey: ['community', 'mentorship', 'mentors'],
  myCommunityProfileQueryKey: ['community', 'members', 'me'],
  myMentorshipMatchesQueryKey: ['community', 'mentorship', 'mine'],
  fetchMentors: vi.fn(),
  fetchMyCommunityProfile: vi.fn(),
  updateMyCommunityProfile: vi.fn(),
  createMentorshipRequest: vi.fn(),
  fetchMyMentorshipMatches: vi.fn(),
  updateMentorshipMatch: vi.fn(),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/community/mentorship',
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

const mockMentors: MentorUser[] = [
  {
    id: 'mentor-1',
    name: 'David Vance',
    avatarUrl: null,
    headline: 'Principal Distributed Systems Architect',
    location: 'Berlin, Germany',
    memberProfile: {
      id: 'profile-1',
      headline: 'Principal Distributed Systems Architect',
      bio: 'Leading high-throughput transaction engines. Passionate about helping engineers master system design and consensus.',
      skills: ['PostgreSQL', 'Go', 'System Design'],
      availableForMentorship: true,
      githubUrl: 'https://github.com/davidvance',
      linkedinUrl: 'https://linkedin.com/in/davidvance',
      websiteUrl: null,
    },
  },
  {
    id: 'mentor-2',
    name: 'Amina Idris',
    avatarUrl: null,
    headline: 'Staff Frontend Infrastructure Engineer',
    location: 'London, UK',
    memberProfile: {
      id: 'profile-2',
      headline: 'Staff Frontend Infrastructure Engineer',
      bio: 'Specializing in design systems, microfrontends, and web performance at scale.',
      skills: ['TypeScript', 'React', 'Leadership'],
      availableForMentorship: true,
      githubUrl: null,
      linkedinUrl: 'https://linkedin.com/in/aminaidris',
      websiteUrl: null,
    },
  },
]

const mockMatches: MentorshipMatch[] = [
  {
    id: 'match-1',
    mentorId: 'user-self',
    mentor: {
      id: 'user-self',
      name: 'Elena Rostova',
      avatarUrl: null,
      headline: 'Staff Engineer',
    },
    menteeId: 'mentee-1',
    mentee: {
      id: 'mentee-1',
      name: 'Kai Tanaka',
      avatarUrl: null,
      headline: 'Junior Backend Developer',
    },
    goal: 'I want to transition into building distributed stream processing systems and learn Apache Kafka fundamentals.',
    status: 'PENDING',
    notes: null,
    createdAt: '2026-02-10T10:00:00Z',
    updatedAt: '2026-02-10T10:00:00Z',
  },
  {
    id: 'match-2',
    mentorId: 'mentor-1',
    mentor: {
      id: 'mentor-1',
      name: 'David Vance',
      avatarUrl: null,
      headline: 'Principal Architect',
    },
    menteeId: 'user-self',
    mentee: {
      id: 'user-self',
      name: 'Elena Rostova',
      avatarUrl: null,
      headline: 'Staff Engineer',
    },
    goal: 'Looking for advice on transitioning into executive staff architecture and cross-team pacing.',
    status: 'ACCEPTED',
    notes: null,
    createdAt: '2026-02-05T10:00:00Z',
    updatedAt: '2026-02-06T10:00:00Z',
  },
]

describe('Mentorship Hub Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: { id: 'user-self', email: 'elena@talora.local', role: 'seeker', name: 'Elena Rostova' },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(communityApi.fetchMentors).mockResolvedValue(mockMentors)
    vi.mocked(communityApi.fetchMyCommunityProfile).mockResolvedValue({
      id: 'profile-self',
      userId: 'user-self',
      isPublic: true,
      headline: 'Staff Engineer',
      bio: null,
      location: 'Berlin',
      skills: ['Go', 'System Design'],
      availableForMentorship: false,
      githubUrl: null,
      linkedinUrl: null,
      websiteUrl: null,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    })
  })

  it('renders mentorship hub with mentors list and skill pills', async () => {
    renderWithClient(<MentorshipHubPage />)

    expect(screen.getByText('1-on-1 Mentorship Hub')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByText('David Vance')).toBeInTheDocument()
      expect(screen.getByText('Amina Idris')).toBeInTheDocument()
    })

    expect(screen.getByText('Principal Distributed Systems Architect')).toBeInTheDocument()
    expect(screen.getByText('Staff Frontend Infrastructure Engineer')).toBeInTheDocument()
    expect(screen.getAllByText('PostgreSQL').length).toBeGreaterThan(0)
    expect(screen.getAllByText('React').length).toBeGreaterThan(0)
  })

  it('filters mentors by search input', async () => {
    renderWithClient(<MentorshipHubPage />)

    await waitFor(() => {
      expect(screen.getByText('David Vance')).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText(/search mentors by name/i)
    fireEvent.change(searchInput, { target: { value: 'Amina' } })

    expect(screen.queryByText('David Vance')).not.toBeInTheDocument()
    expect(screen.getByText('Amina Idris')).toBeInTheDocument()
  })

  it('filters mentors by skill tag pill', async () => {
    renderWithClient(<MentorshipHubPage />)

    await waitFor(() => {
      expect(screen.getByText('David Vance')).toBeInTheDocument()
    })

    const goPill = screen.getByRole('button', { name: 'Go' })
    fireEvent.click(goPill)

    expect(screen.getByText('David Vance')).toBeInTheDocument()
    expect(screen.queryByText('Amina Idris')).not.toBeInTheDocument()
  })

  it('expands mentorship guidance accordion sections', async () => {
    renderWithClient(<MentorshipHubPage />)

    await waitFor(() => {
      expect(screen.getByText('1-on-1 Mentorship Hub')).toBeInTheDocument()
    })

    const accordionBtn = screen.getByRole('button', { name: /session best practices/i })
    expect(accordionBtn).toBeInTheDocument()
    fireEvent.click(accordionBtn)

    expect(await screen.findByText(/keep initial chats to 30-45 minutes/i)).toBeInTheDocument()
  })

  it('filters mentors by seniority level', async () => {
    renderWithClient(<MentorshipHubPage />)

    await waitFor(() => {
      expect(screen.getByText('David Vance')).toBeInTheDocument()
      expect(screen.getByText('Amina Idris')).toBeInTheDocument()
    })

    const foundersBtn = screen.getByRole('button', { name: 'Founders' })
    fireEvent.click(foundersBtn)

    expect(screen.queryByText('David Vance')).not.toBeInTheDocument()
    expect(screen.queryByText('Amina Idris')).not.toBeInTheDocument()
    expect(screen.getByText(/no mentors found/i)).toBeInTheDocument()

    const allLevelsBtn = screen.getByRole('button', { name: 'All Levels' })
    fireEvent.click(allLevelsBtn)

    expect(screen.getByText('David Vance')).toBeInTheDocument()
  })

  it('allows logged-in user to toggle mentorship offering', async () => {
    vi.mocked(communityApi.updateMyCommunityProfile).mockResolvedValue({
      id: 'profile-self',
      userId: 'user-self',
      isPublic: true,
      headline: 'Staff Engineer',
      bio: null,
      location: 'Berlin',
      skills: ['Go'],
      availableForMentorship: true,
      githubUrl: null,
      linkedinUrl: null,
      websiteUrl: null,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    })

    renderWithClient(<MentorshipHubPage />)

    await waitFor(() => {
      expect(screen.getByText('Offer Mentorship')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('Offer Mentorship'))

    await waitFor(() => {
      expect(communityApi.updateMyCommunityProfile).toHaveBeenCalledWith({
        availableForMentorship: true,
        isPublic: true,
      })
    })
  })

  it('opens request modal and submits mentorship request', async () => {
    vi.mocked(communityApi.createMentorshipRequest).mockResolvedValue({
      id: 'match-new',
      mentorId: 'mentor-1',
      mentor: { id: 'mentor-1', name: 'David Vance', avatarUrl: null, headline: null },
      menteeId: 'user-self',
      mentee: { id: 'user-self', name: 'Elena Rostova', avatarUrl: null, headline: null },
      goal: 'I want to master consensus protocols like Raft and Paxos for distributed systems.',
      status: 'PENDING',
      notes: null,
      createdAt: '2026-02-11T00:00:00Z',
      updatedAt: '2026-02-11T00:00:00Z',
    })

    renderWithClient(<MentorshipHubPage />)

    await waitFor(() => {
      expect(screen.getByText('David Vance')).toBeInTheDocument()
    })

    const requestButtons = screen.getAllByRole('button', { name: /request mentorship/i })
    fireEvent.click(requestButtons[0])

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/Connecting with/i)).toBeInTheDocument()

    const textarea = screen.getByLabelText(/what are your goals for this mentorship/i)
    fireEvent.change(textarea, {
      target: {
        value: 'I want to master consensus protocols like Raft and Paxos for distributed systems.',
      },
    })

    const submitBtn = screen.getByRole('button', { name: 'Send Request' })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(communityApi.createMentorshipRequest).toHaveBeenCalledWith({
        mentorId: 'mentor-1',
        goal: 'I want to master consensus protocols like Raft and Paxos for distributed systems.',
      })
    })
  })

  it('uses single-h1 layout semantics, exposes aria-pressed filter states, and links to mentor profiles', async () => {
    renderWithClient(<MentorshipHubPage />)

    await waitFor(() => {
      expect(screen.getByText('David Vance')).toBeInTheDocument()
    })

    // Banner uses h2 because CommunityLayout owns the page h1
    expect(
      screen.getByRole('heading', { level: 2, name: /1-on-1 mentorship hub/i }),
    ).toBeInTheDocument()

    // Filter pills expose aria-pressed
    const goSkillBtn = screen.getByRole('button', { name: 'Go' })
    expect(goSkillBtn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(goSkillBtn)
    expect(goSkillBtn).toHaveAttribute('aria-pressed', 'true')

    // Mentor card links to /community/members/profile-1
    expect(screen.getByRole('link', { name: /view david vance's profile/i })).toHaveAttribute(
      'href',
      '/community/members/profile-1',
    )
  })
})

describe('Mentorship Dashboard Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: { id: 'user-self', email: 'elena@talora.local', role: 'seeker', name: 'Elena Rostova' },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(communityApi.fetchMyMentorshipMatches).mockResolvedValue(mockMatches)
  })

  it('renders incoming requests and allows accepting pending match', async () => {
    vi.mocked(communityApi.updateMentorshipMatch).mockResolvedValue({
      ...mockMatches[0],
      status: 'ACCEPTED',
    })

    renderWithClient(<MentorshipDashboardPage />)

    await waitFor(() => {
      expect(screen.getByText('Kai Tanaka')).toBeInTheDocument()
    })

    expect(screen.getByText(/I want to transition into building distributed stream/i)).toBeInTheDocument()

    const acceptBtn = screen.getByRole('button', { name: /accept/i })
    fireEvent.click(acceptBtn)

    await waitFor(() => {
      expect(communityApi.updateMentorshipMatch).toHaveBeenCalledWith('match-1', {
        status: 'ACCEPTED',
      })
    })
  })

  it('switches to outgoing mentors tab and displays pairing details', async () => {
    renderWithClient(<MentorshipDashboardPage />)

    await waitFor(() => {
      expect(screen.getByText('Kai Tanaka')).toBeInTheDocument()
    })

    const outgoingTab = screen.getByRole('tab', { name: /my mentors & requests/i })
    fireEvent.click(outgoingTab)

    expect(screen.getByText('David Vance')).toBeInTheDocument()
    expect(screen.getByText('Pairing Active')).toBeInTheDocument()
    expect(
      screen.getByText(/Your mentorship request was accepted! Keep an eye on your email/i),
    ).toBeInTheDocument()
  })
})
