import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import EmployerAnalyticsPage from '../page'
import type { TaloraUser } from '@/lib/auth-provider'

const authState = vi.hoisted(() => ({
  user: null as TaloraUser | null,
  loading: false,
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

const analyticsApi = vi.hoisted(() => ({
  fetchEmployerFunnel: vi.fn(),
}))

vi.mock('@/features/analytics/api', () => analyticsApi)

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

describe('EmployerAnalyticsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authState.user = null
    authState.loading = false
  })

  it('renders sign-in prompt when user is not authenticated', () => {
    renderWithClient(<EmployerAnalyticsPage />)

    expect(screen.getByText('Employer Sign-In Required')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute(
      'href',
      '/login?next=/employer-portal/analytics',
    )
  })

  it('renders verified employer gate when user is unauthorized or unverified', async () => {
    authState.user = {
      id: 'usr-1',
      email: 'unverified@example.com',
      name: 'Unverified Lead',
      role: 'seeker',
    }
    analyticsApi.fetchEmployerFunnel.mockRejectedValue(new Error('Forbidden'))

    renderWithClient(<EmployerAnalyticsPage />)

    expect(
      await screen.findByText('Verified Employer Access Only'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Learn About Verification' }),
    ).toHaveAttribute('href', '/employers')
  })

  it('renders pipeline metrics and candidate funnel for verified employer', async () => {
    authState.user = {
      id: 'emp-1',
      email: 'hiring@acme.com',
      name: 'Alice Hiring',
      role: 'seeker',
    }
    analyticsApi.fetchEmployerFunnel.mockResolvedValue({
      employerId: 'emp-id-123',
      companyName: 'Acme Studio',
      funnel: {
        received: 50,
        underReview: 30,
        shortlisted: 15,
        interviewing: 10,
        offered: 4,
        hired: 2,
        rejected: 10,
      },
    })

    renderWithClient(<EmployerAnalyticsPage />)

    expect(await screen.findByText('Acme Studio · Portal')).toBeInTheDocument()
    expect(screen.getByText('Hiring Insights & Pipeline Funnel')).toBeInTheDocument()

    // Metric cards
    expect(screen.getAllByText('50').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('received across active listings')).toBeInTheDocument()

    expect(screen.getAllByText('2').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('successful talent matches')).toBeInTheDocument()

    // Funnel chart elements
    expect(screen.getAllByText('Received').length).toBe(2)
    expect(screen.getByText('50 (100%)')).toBeInTheDocument()
    expect(screen.getByText('Candidate Conversion Funnel')).toBeInTheDocument()
  })
})
