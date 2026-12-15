import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DashboardOverviewPage from '../page'
import type { Application } from '@/lib/api/types'

const authState = vi.hoisted(() => ({
  user: {
    id: 'user-1',
    name: 'Maya Lin',
    email: 'maya@example.com',
    role: 'seeker' as const,
  },
  loading: false,
}))

const routerMock = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => routerMock,
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

const appsApi = vi.hoisted(() => ({
  fetchMyApplications: vi.fn(),
}))

vi.mock('@/features/applications/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/applications/api')>()
  return { ...actual, ...appsApi }
})

const savedApi = vi.hoisted(() => ({
  fetchSavedJobs: vi.fn(),
}))

vi.mock('@/features/saved-jobs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/saved-jobs/api')>()
  return { ...actual, ...savedApi }
})

const alertsApi = vi.hoisted(() => ({
  fetchJobAlerts: vi.fn(),
}))

vi.mock('@/features/alerts/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/alerts/api')>()
  return { ...actual, ...alertsApi }
})

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockApp: Application = {
  id: 'app-1',
  jobId: 'job-1',
  userId: 'user-1',
  applicantName: 'Maya Lin',
  applicantEmail: 'maya@example.com',
  applicantPhone: null,
  coverLetter: 'Excited about this opportunity.',
  portfolioUrl: null,
  resumePath: null,
  resumeFileName: null,
  status: 'UNDER_REVIEW',
  submittedAt: '2026-10-10T12:00:00.000Z',
  updatedAt: '2026-10-10T12:00:00.000Z',
  job: {
    id: 'job-1',
    slug: 'senior-product-designer',
    title: 'Senior Product Designer',
    location: 'Remote',
    status: 'PUBLISHED',
    employer: { name: 'Acme Studio', logoUrl: null },
  },
}

describe('DashboardOverviewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    appsApi.fetchMyApplications.mockReset()
    savedApi.fetchSavedJobs.mockReset()
    alertsApi.fetchJobAlerts.mockReset()
  })

  it('renders metric counts and an empty application prompt when no submissions exist', async () => {
    appsApi.fetchMyApplications.mockResolvedValue([])
    savedApi.fetchSavedJobs.mockResolvedValue([])
    alertsApi.fetchJobAlerts.mockResolvedValue([])

    renderWithClient(<DashboardOverviewPage />)

    expect(await screen.findByText('No applications yet')).toBeInTheDocument()
    expect(screen.getByText(/browse curated jobs/i)).toBeInTheDocument()
    expect(screen.getByText('Saved roles')).toBeInTheDocument()
    expect(screen.getByText('Job alerts')).toBeInTheDocument()
  })

  it('renders the latest application card with status chip when applications exist', async () => {
    appsApi.fetchMyApplications.mockResolvedValue([mockApp])
    savedApi.fetchSavedJobs.mockResolvedValue([])
    alertsApi.fetchJobAlerts.mockResolvedValue([])

    renderWithClient(<DashboardOverviewPage />)

    expect(await screen.findByText('Senior Product Designer')).toBeInTheDocument()
    expect(screen.getByText('Under review')).toBeInTheDocument()
    expect(screen.getByText(/Acme Studio · Remote/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /view role/i })).toHaveAttribute(
      'href',
      '/jobs/senior-product-designer',
    )
  })

  it('renders quick actions toolbar with semantic links', async () => {
    appsApi.fetchMyApplications.mockResolvedValue([])
    savedApi.fetchSavedJobs.mockResolvedValue([])
    alertsApi.fetchJobAlerts.mockResolvedValue([])

    renderWithClient(<DashboardOverviewPage />)

    expect(screen.getByRole('navigation', { name: /quick actions/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /browse openings/i })).toHaveAttribute('href', '/jobs')
    expect(screen.getByRole('link', { name: /upload updated resume/i })).toHaveAttribute(
      'href',
      '/dashboard/profile',
    )
    expect(screen.getByRole('link', { name: /review mentorship matches/i })).toHaveAttribute(
      'href',
      '/dashboard/mentorship',
    )
  })

  it('renders profile strength banner when profile is incomplete', async () => {
    appsApi.fetchMyApplications.mockResolvedValue([])
    savedApi.fetchSavedJobs.mockResolvedValue([])
    alertsApi.fetchJobAlerts.mockResolvedValue([])

    renderWithClient(<DashboardOverviewPage />)

    expect(await screen.findByRole('region', { name: /profile strength/i })).toBeInTheDocument()
  })
})
