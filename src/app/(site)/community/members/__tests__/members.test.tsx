import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import MembersDirectoryPage from '../page'
import MemberDetailPage from '../[id]/page'
import * as communityApi from '@/features/community/api'
import * as authProvider from '@/lib/auth-provider'
import type { MemberProfile } from '@/features/community/types'

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

vi.mock('@/features/community/api', () => ({
  fetchCommunityMembers: vi.fn(),
  fetchMemberProfile: vi.fn(),
  fetchMyCommunityProfile: vi.fn(),
  updateMyCommunityProfile: vi.fn(),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: vi.fn(),
}))

let mockSearchParams = new URLSearchParams()
const mockReplace = vi.fn()

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'mem-1' }),
  usePathname: () => '/community/members',
  useRouter: () => ({ push: vi.fn(), replace: mockReplace, refresh: vi.fn() }),
  useSearchParams: () => mockSearchParams,
}))

const mockMembers: MemberProfile[] = [
  {
    id: 'mem-1',
    userId: 'user-1',
    name: 'Elena Rostova',
    headline: 'Senior Distributed Systems Architect',
    bio: 'Specializing in high-throughput streaming systems, Kafka, and Rust.',
    location: 'Berlin, Germany',
    skills: ['Rust', 'Kafka', 'Go', 'Kubernetes'],
    availableForMentorship: true,
    isPublic: true,
    githubUrl: 'https://github.com/elena-rostova',
    linkedinUrl: 'https://linkedin.com/in/elena-rostova',
    createdAt: '2026-01-15T00:00:00Z',
    updatedAt: '2026-01-15T00:00:00Z',
  },
  {
    id: 'mem-2',
    userId: 'user-2',
    name: 'Marcus Chen',
    headline: 'Lead Product Designer',
    bio: 'Crafting accessible design systems and typography-driven UI.',
    location: 'San Francisco, CA',
    skills: ['Figma', 'Design Systems', 'WCAG', 'React'],
    availableForMentorship: false,
    isPublic: true,
    websiteUrl: 'https://marcuschen.design',
    createdAt: '2026-02-01T00:00:00Z',
    updatedAt: '2026-02-01T00:00:00Z',
  },
]

describe('Community Members Directory', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSearchParams = new URLSearchParams()
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: null,
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(communityApi.fetchCommunityMembers).mockResolvedValue(mockMembers)
    vi.mocked(communityApi.fetchMyCommunityProfile).mockResolvedValue(null)
  })

  it('renders directory with member cards and details', async () => {
    renderWithClient(<MembersDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
      expect(screen.getByText('Marcus Chen')).toBeInTheDocument()
    })

    expect(screen.getByText('Senior Distributed Systems Architect')).toBeInTheDocument()
    expect(screen.getByText('Lead Product Designer')).toBeInTheDocument()
    expect(screen.getAllByText('Available for Mentorship').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Rust')).toBeInTheDocument()
    expect(screen.getByText('Figma')).toBeInTheDocument()
  })

  it('filters members by search query', async () => {
    renderWithClient(<MembersDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
    })

    const searchInput = screen.getByRole('searchbox', { name: /search members/i })
    fireEvent.change(searchInput, { target: { value: 'Design' } })

    expect(screen.queryByText('Elena Rostova')).not.toBeInTheDocument()
    expect(screen.getByText('Marcus Chen')).toBeInTheDocument()
  })

  it('filters members by mentorship availability toggle', async () => {
    renderWithClient(<MembersDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
      expect(screen.getByText('Marcus Chen')).toBeInTheDocument()
    })

    const mentorFilterCheckbox = screen.getByRole('checkbox', { name: /available for mentorship/i })
    fireEvent.click(mentorFilterCheckbox)

    expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
    expect(screen.queryByText('Marcus Chen')).not.toBeInTheDocument()
  })

  it('initializes filters from URL search params', async () => {
    mockSearchParams = new URLSearchParams('q=Rust&mentorship=true')
    renderWithClient(<MembersDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
    })

    const searchInput = screen.getByRole('searchbox', { name: /search members/i }) as HTMLInputElement
    expect(searchInput.value).toBe('Rust')

    const mentorFilterCheckbox = screen.getByRole('checkbox', { name: /available for mentorship/i }) as HTMLInputElement
    expect(mentorFilterCheckbox.checked).toBe(true)

    expect(screen.queryByText('Marcus Chen')).not.toBeInTheDocument()
  })

  it('renders active filter chips and clears them when chip remove button is clicked', async () => {
    mockSearchParams = new URLSearchParams('q=Rust&mentorship=true')
    renderWithClient(<MembersDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
    })

    // Active filter chips should be visible
    expect(screen.getByText(/query: "Rust"/i)).toBeInTheDocument()
    expect(screen.getByText(/mentorship only/i)).toBeInTheDocument()

    // Remove the search query chip
    const removeSearchChip = screen.getByRole('button', { name: /remove search filter/i })
    fireEvent.click(removeSearchChip)

    const searchInput = screen.getByRole('searchbox', { name: /search members/i }) as HTMLInputElement
    expect(searchInput.value).toBe('')

    // Remove the mentorship chip
    const removeMentorshipChip = screen.getByRole('button', { name: /remove mentorship filter/i })
    fireEvent.click(removeMentorshipChip)

    const mentorFilterCheckbox = screen.getByRole('checkbox', { name: /available for mentorship/i }) as HTMLInputElement
    expect(mentorFilterCheckbox.checked).toBe(false)

    // All members should be visible again
    expect(screen.getByText('Marcus Chen')).toBeInTheDocument()
  })

  it('renders seeker opt-in banner and toggles directory visibility', async () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: { id: 'user-1', email: 'seeker@talora.local', role: 'seeker', name: 'Elena Rostova' },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })

    const currentProfile: MemberProfile = {
      ...mockMembers[0],
      isPublic: false,
    }
    vi.mocked(communityApi.fetchMyCommunityProfile).mockResolvedValue(currentProfile)
    vi.mocked(communityApi.updateMyCommunityProfile).mockResolvedValue({
      ...currentProfile,
      isPublic: true,
    })

    renderWithClient(<MembersDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText(/your profile is private\/hidden/i)).toBeInTheDocument()
    })

    const toggleBtn = screen.getByRole('button', {
      name: /toggle profile directory visibility/i,
    })
    fireEvent.click(toggleBtn)

    await waitFor(() => {
      expect(communityApi.updateMyCommunityProfile).toHaveBeenCalledWith({ isPublic: true })
      expect(screen.getByText(/your profile is now visible/i)).toBeInTheDocument()
    })
  })

  it('renders retryable error state on fetch failure', async () => {
    vi.mocked(communityApi.fetchCommunityMembers).mockRejectedValue(new Error('Network error'))

    renderWithClient(<MembersDirectoryPage />)

    await waitFor(() => {
      expect(screen.getByText(/failed to load community members/i)).toBeInTheDocument()
    })

    const retryBtn = screen.getByRole('button', { name: /try again/i })
    expect(retryBtn).toBeInTheDocument()

    vi.mocked(communityApi.fetchCommunityMembers).mockResolvedValue(mockMembers)
    fireEvent.click(retryBtn)

    await waitFor(() => {
      expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
    })
  })
})

describe('Community Member Detail Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSearchParams = new URLSearchParams()
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: null,
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(communityApi.fetchMemberProfile).mockResolvedValue(mockMembers[0])
  })

  it('renders detailed member profile information', async () => {
    renderWithClient(<MemberDetailPage />)

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Elena Rostova' })).toBeInTheDocument()
    })

    expect(screen.getByText('Senior Distributed Systems Architect')).toBeInTheDocument()
    expect(
      screen.getByText(/Specializing in high-throughput streaming systems/i),
    ).toBeInTheDocument()
    expect(screen.getByText('Berlin, Germany')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /github/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back to directory/i })).toBeInTheDocument()
  })

  it('renders error alert when member profile is not found', async () => {
    vi.mocked(communityApi.fetchMemberProfile).mockRejectedValue(new Error('Not found'))

    renderWithClient(<MemberDetailPage />)

    await waitFor(() => {
      expect(screen.getByText(/we could not find this community member/i)).toBeInTheDocument()
    })
  })
})
