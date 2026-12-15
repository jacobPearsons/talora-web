import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CommunityPage from '../page'
import { CommunityNav } from '@/components/community/CommunityNav'
import { CommunityHeader } from '@/components/community/CommunityHeader'
import { CommunityGate } from '@/components/community/CommunityGate'

let currentPathname = '/community'
const mockReplace = vi.fn()
let authState: { user: { id: string; name: string; role: string } | null; loading: boolean } = {
  user: { id: 'usr_1', name: 'Elena', role: 'SEEKER' },
  loading: false,
}

vi.mock('next/navigation', () => ({
  usePathname: () => currentPathname,
  useRouter: () => ({ replace: mockReplace }),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

describe('Community Navigation & Sanctuary Hub', () => {
  beforeEach(() => {
    currentPathname = '/community'
    mockReplace.mockReset()
    authState = { user: { id: 'usr_1', name: 'Elena', role: 'SEEKER' }, loading: false }
  })

  it('renders all 6 community nav links including Overview and Sponsorships with 44px touch targets', () => {
    currentPathname = '/community/sponsorships'
    render(<CommunityNav />)

    const nav = screen.getByRole('navigation', { name: /community sub-navigation/i })
    expect(nav).toBeInTheDocument()

    const expectedLinks = [
      { name: 'Overview', href: '/community', current: false },
      { name: 'Directory', href: '/community/members', current: false },
      { name: 'Discussions', href: '/community/forum', current: false },
      { name: 'Events', href: '/community/events', current: false },
      { name: 'Mentorship', href: '/community/mentorship', current: false },
      { name: 'Sponsorships', href: '/community/sponsorships', current: true },
    ]

    for (const item of expectedLinks) {
      const link = screen.getByRole('link', { name: item.name })
      expect(link).toHaveAttribute('href', item.href)
      expect(link.className).toContain('min-h-11')
      if (item.current) {
        expect(link).toHaveAttribute('aria-current', 'page')
      } else {
        expect(link).not.toHaveAttribute('aria-current', 'page')
      }
    }
  })

  it('renders h1 on hub routes and non-heading p on detail routes for strict single-h1 WCAG hierarchy', () => {
    currentPathname = '/community/members'
    const { rerender } = render(<CommunityHeader />)
    expect(
      screen.getByRole('heading', { level: 1, name: 'Talora Community' }),
    ).toBeInTheDocument()

    currentPathname = '/community/events/ama-architects'
    rerender(<CommunityHeader />)
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Talora Community' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText('Talora Community')).toBeInTheDocument()

    currentPathname = '/community/forum/thread/postgres-pools'
    rerender(<CommunityHeader />)
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Talora Community' }),
    ).not.toBeInTheDocument()

    currentPathname = '/community/members/usr_42'
    rerender(<CommunityHeader />)
    expect(
      screen.queryByRole('heading', { level: 1, name: 'Talora Community' }),
    ).not.toBeInTheDocument()
  })

  it('renders the Community Sanctuary overview page with trust pillars and all 5 space cards', () => {
    render(<CommunityPage />)

    expect(
      screen.getByRole('heading', { level: 2, name: /explore the community/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/moderated, signal-first sanctuary/i)).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /member directory/i })).toHaveAttribute(
      'href',
      '/community/members',
    )
    expect(screen.getByRole('link', { name: /discussions/i })).toHaveAttribute(
      'href',
      '/community/forum',
    )
    expect(screen.getByRole('link', { name: /events/i })).toHaveAttribute(
      'href',
      '/community/events',
    )
    expect(screen.getByRole('link', { name: /mentorship/i })).toHaveAttribute(
      'href',
      '/community/mentorship',
    )
    expect(screen.getByRole('link', { name: /sponsorships/i })).toHaveAttribute(
      'href',
      '/community/sponsorships',
    )
  })

  it('redirects anonymous visitors to /signup?next=... and hides community children until registered', () => {
    currentPathname = '/community/forum'
    authState = { user: null, loading: false }

    render(
      <CommunityGate>
        <div>Secret Member Threads</div>
      </CommunityGate>,
    )

    expect(mockReplace).toHaveBeenCalledWith('/signup?next=%2Fcommunity%2Fforum')
    expect(screen.queryByText('Secret Member Threads')).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: /members-only community sanctuary/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /create an account/i })).toHaveAttribute(
      'href',
      '/signup?next=%2Fcommunity%2Fforum',
    )
    expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute(
      'href',
      '/login?next=%2Fcommunity%2Fforum',
    )
  })

  it('shows loading skeleton while auth state initializes and renders children once authenticated', () => {
    authState = { user: null, loading: true }
    const { rerender } = render(
      <CommunityGate>
        <div>Unlocked Community Content</div>
      </CommunityGate>,
    )

    expect(screen.getByTestId('community-gate-loading')).toBeInTheDocument()
    expect(screen.queryByText('Unlocked Community Content')).not.toBeInTheDocument()
    expect(mockReplace).not.toHaveBeenCalled()

    authState = { user: { id: 'usr_1', name: 'Elena', role: 'SEEKER' }, loading: false }
    rerender(
      <CommunityGate>
        <div>Unlocked Community Content</div>
      </CommunityGate>,
    )

    expect(screen.getByText('Unlocked Community Content')).toBeInTheDocument()
    expect(mockReplace).not.toHaveBeenCalled()
  })
})
