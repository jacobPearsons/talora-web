import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MemberDetailPage from '../[id]/page'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import * as communityApi from '@/features/community/api'

const mockMember = vi.hoisted(() => ({
  id: 'usr_42',
  userId: 'user_42',
  name: 'Katherine Johnson',
  headline: 'Orbital Mechanics Lead',
  location: 'Hampton, VA',
  bio: 'Pioneered trajectory calculations at NASA.',
  skills: ['Mathematics', 'Fortran', 'Orbital Mechanics'],
  projects: [
    {
      id: 'proj-1',
      title: 'Mercury Orbital Return Model',
      description: 'Deterministic trajectory solver for atmospheric reentry.',
      url: 'https://example.com/mercury-solver',
      tags: ['Mathematics', 'Fortran'],
      featured: true,
    },
  ],
  availableForMentorship: true,
  isPublic: true,
  user: {
    id: 'user_42',
    username: 'kjohnson',
    name: 'Katherine Johnson',
    avatarUrl: 'https://example.com/kj.jpg',
  },
  endorsementsSummary: [
    { skillName: 'Mathematics', count: 5, endorsers: [], viewerHasEndorsed: true },
    { skillName: 'Orbital Mechanics', count: 2, endorsers: [], viewerHasEndorsed: false },
  ],
  activityStats: {
    forumContributions: 7,
    eventsAttended: 3,
    mentorshipSessions: 2,
  },
}))

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'usr_42' }),
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('@/features/community/api', () => ({
  fetchMemberProfile: vi.fn(),
  createMentorshipRequest: vi.fn().mockResolvedValue({ id: 'req_1' }),
  endorseSkill: vi.fn().mockResolvedValue({
    id: 'end_1',
    profileId: 'usr_42',
    endorserId: 'usr_me',
    skillName: 'Fortran',
  }),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => ({ user: { id: 'usr_me', role: 'seeker' } }),
}))

function renderDetail() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <MemberDetailPage />
    </QueryClientProvider>,
  )
}

describe('MemberDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(communityApi.fetchMemberProfile).mockResolvedValue(mockMember)
  })

  it('renders member details, breadcrumbs, and opens mentorship request modal', async () => {
    renderDetail()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Katherine Johnson' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Orbital Mechanics Lead')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /view public portfolio/i })).toHaveAttribute(
      'href',
      '/talent/kjohnson',
    )

    const requestBtn = screen.getByRole('button', { name: /request mentorship/i })
    fireEvent.click(requestBtn)
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('renders real activityStats and portfolio projects from API without hardcoded metrics', async () => {
    renderDetail()

    await screen.findByRole('heading', { level: 1, name: 'Katherine Johnson' })

    expect(screen.getByText('7')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.queryByText('12')).not.toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Mercury Orbital Return Model' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Deterministic trajectory solver for atmospheric reentry.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /view project/i })).toHaveAttribute(
      'href',
      'https://example.com/mercury-solver',
    )
  })

  it('renders real endorsement counts and allows endorsing an unendorsed skill', async () => {
    renderDetail()

    await screen.findByRole('heading', { level: 1, name: 'Katherine Johnson' })

    const endorseFortranBtn = screen.getByRole('button', { name: /endorse fortran/i })
    expect(endorseFortranBtn).toBeInTheDocument()

    fireEvent.click(endorseFortranBtn)

    await waitFor(() => {
      expect(communityApi.endorseSkill).toHaveBeenCalledWith('usr_42', {
        skillName: 'Fortran',
      })
    })
  })
})
