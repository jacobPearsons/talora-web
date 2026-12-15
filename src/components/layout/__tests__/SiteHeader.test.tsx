import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SiteHeader } from '../SiteHeader'

const { mockPathname, mockUseAuth } = vi.hoisted(() => ({
  mockPathname: { current: '/' },
  mockUseAuth: vi.fn(),
}))

vi.mock('next/navigation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/navigation')>()
  return { ...actual, usePathname: () => mockPathname.current }
})

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => mockUseAuth(),
}))

vi.mock('@/lib/theme-provider', () => ({
  useTheme: () => ({
    theme: 'light',
    setTheme: vi.fn(),
    toggleTheme: vi.fn(),
  }),
}))

vi.mock('@/lib/notifications-provider', () => ({
  useNotifications: () => ({
    items: [],
    unreadCount: 0,
    loading: false,
    error: null,
    connected: false,
    refresh: vi.fn(),
    markRead: vi.fn(),
    markAllRead: vi.fn(),
  }),
}))

function setAuth(user: { id: string; name: string; email: string; role: string } | null) {
  mockUseAuth.mockReturnValue({
    user,
    loading: false,
    refresh: vi.fn(),
    setSession: vi.fn(),
    logout: vi.fn(),
  })
}

describe('SiteHeader', () => {
  beforeEach(() => {
    mockPathname.current = '/'
    setAuth(null)
  })

  it('renders the main navigation, theme toggle, and sign in link when logged out', () => {
    render(<SiteHeader />)

    const nav = screen.getByRole('navigation', { name: /main/i })
    expect(within(nav).getByRole('link', { name: 'Jobs' })).toHaveAttribute('href', '/jobs')
    expect(within(nav).getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog')
    expect(within(nav).getByRole('link', { name: 'For Employers' })).toHaveAttribute(
      'href',
      '/employers',
    )
    expect(within(nav).getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about')

    expect(screen.getByRole('button', { name: /switch to dark mode/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument()
  })

  it('shows the dashboard link when a user is signed in', () => {
    setAuth({
      id: 'u1',
      name: 'Amara',
      email: 'amara@example.com',
      role: 'seeker',
    })

    render(<SiteHeader />)

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/dashboard',
    )
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })

  it('opens the mobile menu, moves focus into it, and restores focus on Escape', async () => {
    const user = userEvent.setup()
    render(<SiteHeader />)

    const toggle = screen.getByRole('button', { name: /open menu/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'site-mobile-menu')
    expect(toggle).toHaveClass('min-h-11', 'min-w-11')

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const mobileNav = screen.getByRole('navigation', { name: /mobile/i })
    expect(within(mobileNav).getByRole('link', { name: 'Jobs' })).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('navigation', { name: /mobile/i })).not.toBeInTheDocument()
    expect(toggle).toHaveFocus()
  })

  it('closes the mobile menu when the pathname changes', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<SiteHeader />)

    await user.click(screen.getByRole('button', { name: /open menu/i }))
    expect(screen.getByRole('navigation', { name: /mobile/i })).toBeInTheDocument()

    mockPathname.current = '/jobs'
    rerender(<SiteHeader />)

    expect(screen.queryByRole('navigation', { name: /mobile/i })).not.toBeInTheDocument()
  })
})
