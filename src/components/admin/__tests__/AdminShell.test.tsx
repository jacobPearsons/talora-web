import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminShell } from '../AdminShell'

const mockAuth = vi.hoisted(() => ({
  user: null as { id: string; name: string; email: string; role: string } | null,
  loading: false,
  logout: vi.fn(),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => mockAuth,
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin',
  useRouter: () => ({
    push: vi.fn(),
  }),
}))

describe('AdminShell', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuth.user = null
    mockAuth.loading = false
  })

  it('renders loading skeleton while auth is loading', () => {
    mockAuth.loading = true
    const { container } = render(
      <AdminShell>
        <div>Content</div>
      </AdminShell>,
    )
    expect(screen.queryByText('Content')).not.toBeInTheDocument()
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0)
  })

  it('renders sign in prompt when user is not authenticated', () => {
    mockAuth.user = null
    render(
      <AdminShell>
        <div>Content</div>
      </AdminShell>,
    )
    expect(screen.getByText('Staff Sign In Required')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /sign in to continue/i })).toHaveAttribute(
      'href',
      '/login?next=%2Fadmin',
    )
    expect(screen.queryByText('Content')).not.toBeInTheDocument()
  })

  it('renders access restricted alert when user is a seeker', () => {
    mockAuth.user = {
      id: 'seeker-1',
      name: 'Amara Seeker',
      email: 'seeker@example.com',
      role: 'seeker',
    }
    render(
      <AdminShell>
        <div>Content</div>
      </AdminShell>,
    )
    expect(screen.getByText('Access Restricted')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /go to seeker dashboard/i })).toHaveAttribute(
      'href',
      '/dashboard',
    )
    expect(screen.queryByText('Content')).not.toBeInTheDocument()
  })

  it('renders full staff navigation and content for admin', () => {
    mockAuth.user = {
      id: 'admin-1',
      name: 'Operations Admin',
      email: 'admin@talora.local',
      role: 'admin',
    }
    render(
      <AdminShell>
        <div>Admin Dashboard Content</div>
      </AdminShell>,
    )
    expect(screen.getByText('Admin Dashboard Content')).toBeInTheDocument()
    expect(screen.getByText('Administrator')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /inquiries/i })).toHaveAttribute(
      'href',
      '/admin/inquiries',
    )
    expect(screen.getByRole('link', { name: /curated jobs/i })).toHaveAttribute(
      'href',
      '/admin/jobs',
    )
    expect(screen.getByRole('link', { name: /audit log/i })).toHaveAttribute(
      'href',
      '/admin/audit',
    )
  })

  it('renders read-only banner for viewer role', () => {
    mockAuth.user = {
      id: 'viewer-1',
      name: 'Readonly Viewer',
      email: 'viewer@talora.local',
      role: 'viewer',
    }
    render(
      <AdminShell>
        <div>Viewer Content</div>
      </AdminShell>,
    )
    expect(screen.getByText('Viewer Content')).toBeInTheDocument()
    expect(screen.getByText('Viewer (Read-only)')).toBeInTheDocument()
    expect(screen.getByText('Read-only Session')).toBeInTheDocument()
  })
})
