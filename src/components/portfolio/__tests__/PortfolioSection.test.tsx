import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api/client'
import type { MemberProfile } from '@/features/community/types'
import { PortfolioSection } from '../PortfolioSection'

const authState = vi.hoisted(() => ({
  user: {
    id: 'user-1',
    name: 'Maya Lin',
    email: 'maya@example.com',
    role: 'seeker' as const,
    username: null as string | null,
  },
  setSession: vi.fn(),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

const toast = vi.hoisted(() => ({ showToast: vi.fn() }))

vi.mock('@/lib/toast-provider', () => ({
  useToast: () => toast,
}))

const communityApi = vi.hoisted(() => ({
  fetchMyCommunityProfile: vi.fn(),
  updateMyCommunityProfile: vi.fn(),
}))

vi.mock('@/features/community/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/community/api')>()
  return { ...actual, ...communityApi }
})

const authApi = vi.hoisted(() => ({
  updateMyProfile: vi.fn(),
}))

vi.mock('@/features/auth/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/auth/api')>()
  return { ...actual, ...authApi }
})

function makeProfile(overrides: Partial<MemberProfile> = {}): MemberProfile {
  return {
    id: 'profile-1',
    userId: 'user-1',
    isPublic: false,
    headline: 'Staff Product Designer',
    bio: 'Design systems leader.',
    location: 'San Francisco, CA',
    skills: ['Figma', 'React'],
    projects: [],
    availableForMentorship: true,
    ...overrides,
  }
}

function renderSection() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  render(
    <QueryClientProvider client={client}>
      <PortfolioSection />
    </QueryClientProvider>,
  )

  return client
}

describe('PortfolioSection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authState.user.username = null
    authState.setSession.mockReset()
    toast.showToast.mockReset()
    communityApi.fetchMyCommunityProfile.mockReset()
    communityApi.updateMyCommunityProfile.mockReset()
    authApi.updateMyProfile.mockReset()
  })

  it('renders the loaded profile settings', async () => {
    communityApi.fetchMyCommunityProfile.mockResolvedValue(makeProfile())

    renderSection()

    expect(
      await screen.findByText(/publish my talent profile/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/save a username to get a shareable public profile link/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: /view public profile/i }),
    ).not.toBeInTheDocument()
  })

  it('shows the public profile link only when a username exists', async () => {
    authState.user.username = 'maya-lin'
    communityApi.fetchMyCommunityProfile.mockResolvedValue(makeProfile())

    renderSection()

    const link = await screen.findByRole('link', {
      name: /view public profile/i,
    })
    expect(link).toHaveAttribute('href', '/talent/maya-lin')
  })

  it('saves visibility changes', async () => {
    const user = userEvent.setup()
    const profile = makeProfile()
    communityApi.fetchMyCommunityProfile.mockResolvedValue(profile)
    communityApi.updateMyCommunityProfile.mockResolvedValue({
      ...profile,
      isPublic: true,
    })

    renderSection()

    const toggle = await screen.findByRole('checkbox', {
      name: /publish my talent profile/i,
    })
    await user.click(toggle)

    await waitFor(() =>
      expect(communityApi.updateMyCommunityProfile).toHaveBeenCalledWith({
        isPublic: true,
      }),
    )
    expect(toast.showToast).toHaveBeenCalledWith(
      'success',
      expect.stringMatching(/now live/i),
    )
  })

  it('saves a username and reveals the public profile link', async () => {
    const user = userEvent.setup()
    communityApi.fetchMyCommunityProfile.mockResolvedValue(makeProfile())
    authApi.updateMyProfile.mockResolvedValue({
      id: 'user-1',
      name: 'Maya Lin',
      email: 'maya@example.com',
      role: 'SEEKER',
      username: 'maya-lin',
    })

    renderSection()

    const input = await screen.findByLabelText(/public username/i)
    await user.type(input, 'maya-lin')
    await user.click(screen.getByRole('button', { name: /save username/i }))

    await waitFor(() =>
      expect(authApi.updateMyProfile).toHaveBeenCalledWith({
        username: 'maya-lin',
      }),
    )
    expect(
      await screen.findByRole('link', { name: /view public profile/i }),
    ).toHaveAttribute('href', '/talent/maya-lin')
  })

  it('saves showcase projects through the community profile API', async () => {
    const user = userEvent.setup()
    const profile = makeProfile()
    communityApi.fetchMyCommunityProfile.mockResolvedValue(profile)
    communityApi.updateMyCommunityProfile.mockResolvedValue({
      ...profile,
      projects: [{ title: 'New project' }],
    })

    renderSection()

    await screen.findByText(/no projects yet/i)
    await user.type(screen.getByLabelText(/project title/i), 'New project')
    await user.click(screen.getByRole('button', { name: /add project/i }))

    await waitFor(() =>
      expect(communityApi.updateMyCommunityProfile).toHaveBeenCalledWith({
        projects: [expect.objectContaining({ title: 'New project' })],
      }),
    )
  })

  it('shows an error state when the profile cannot be loaded', async () => {
    communityApi.fetchMyCommunityProfile.mockRejectedValue(
      new ApiError('Profile service unavailable', 500),
    )

    renderSection()

    expect(
      await screen.findByText(/could not load your portfolio/i),
    ).toBeInTheDocument()
    expect(screen.getByText('Profile service unavailable')).toBeInTheDocument()
  })
})
