import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminAnalyticsPage from '../page'

const analyticsApi = vi.hoisted(() => ({
  fetchAdminOverview: vi.fn(),
  fetchVerificationVelocity: vi.fn(),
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

describe('AdminAnalyticsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders operations overview metrics and verification velocity', async () => {
    analyticsApi.fetchAdminOverview.mockResolvedValue({
      totalJobs: 25,
      publishedJobs: 18,
      totalEmployers: 12,
      verifiedEmployers: 10,
      totalApplications: 140,
      totalUsers: 85,
    })

    analyticsApi.fetchVerificationVelocity.mockResolvedValue({
      verifiedInPeriod: 6,
      averageVerificationHours: 14,
    })

    renderWithClient(<AdminAnalyticsPage />)

    expect(screen.getByText('Operations Analytics')).toBeInTheDocument()

    // Assert that metric values appear
    expect(await screen.findByText('18')).toBeInTheDocument()
    expect(screen.getByText('of 25 total listings')).toBeInTheDocument()

    expect(screen.getByText('10')).toBeInTheDocument()
    expect(screen.getByText('of 12 total leads')).toBeInTheDocument()

    expect(screen.getByText('140')).toBeInTheDocument()
    expect(screen.getByText('85')).toBeInTheDocument()

    // Verification velocity section
    expect(await screen.findByText('14h')).toBeInTheDocument()
    expect(screen.getByText('from lead creation to full verification')).toBeInTheDocument()
    expect(screen.getByText('6')).toBeInTheDocument()
    expect(screen.getByText('employers vetted in the last 30 days')).toBeInTheDocument()
  })

  it('renders error alert when metrics fail to load', async () => {
    analyticsApi.fetchAdminOverview.mockRejectedValue(new Error('Unauthorized'))
    analyticsApi.fetchVerificationVelocity.mockResolvedValue({
      verifiedInPeriod: 0,
      averageVerificationHours: 0,
    })

    renderWithClient(<AdminAnalyticsPage />)

    expect(
      await screen.findByText(/Failed to load analytics metrics/),
    ).toBeInTheDocument()
  })
})
