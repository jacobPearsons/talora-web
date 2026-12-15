import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SavedJobsPage from '../saved-jobs/page'
import type { SavedJob } from '@/lib/api/types'

const savedApi = vi.hoisted(() => ({
  fetchSavedJobs: vi.fn(),
  removeSavedJob: vi.fn(),
}))

vi.mock('@/features/saved-jobs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/saved-jobs/api')>()
  return { ...actual, ...savedApi }
})

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => ({
    user: {
      name: 'Maya Lin',
      email: 'maya@example.com',
      resumeFileName: 'maya-resume.pdf',
    },
  }),
}))

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockEmployer = {
  id: 'emp-1',
  name: 'Apex Labs',
  slug: 'apex-labs',
  verified: true,
  logoUrl: null,
  website: 'https://apexlabs.example.com',
  industry: 'Software',
  location: 'Remote',
  size: '11-50',
  description: 'Building tools',
  about: 'Building tools for teams',
  verificationStatus: 'VERIFIED' as const,
  activeJobsCount: 3,
}

const mockSavedJobs: SavedJob[] = [
  {
    id: 'save-1',
    jobId: 'job-1',
    userId: 'user-1',
    job: {
      id: 'job-1',
      slug: 'senior-fullstack-dev',
      title: 'Senior Fullstack Dev',
      company: 'Apex Labs',
      companyLogo: null,
      employer: mockEmployer,
      location: 'Remote, US',
      remote: true,
      featured: true,
      salaryMin: 140000,
      salaryMax: 175000,
      currency: 'USD',
      employmentType: 'Full-time',
      category: 'ENGINEERING',
      seniority: 'SENIOR',
      postedAt: '2026-10-01T00:00:00Z',
      expiresAt: '2026-11-01T00:00:00Z',
      tags: ['React', 'TypeScript'],
    },
  },
  {
    id: 'save-2',
    jobId: 'job-2',
    userId: 'user-1',
    job: {
      id: 'job-2',
      slug: 'site-reliability-engineer',
      title: 'Site Reliability Engineer',
      company: 'DataCore',
      companyLogo: null,
      employer: { ...mockEmployer, name: 'DataCore', slug: 'datacore' },
      location: 'New York, NY',
      remote: false,
      featured: false,
      salaryMin: 160000,
      salaryMax: 190000,
      currency: 'USD',
      employmentType: 'Full-time',
      category: 'OPERATIONS',
      seniority: 'SENIOR',
      postedAt: '2026-10-02T00:00:00Z',
      expiresAt: '2026-11-02T00:00:00Z',
      tags: ['Kubernetes', 'Go'],
    },
  },
]

describe('SavedJobsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    savedApi.fetchSavedJobs.mockReset()
    savedApi.removeSavedJob.mockReset()
  })

  it('renders an empty state when no saved jobs exist', async () => {
    savedApi.fetchSavedJobs.mockResolvedValue([])
    renderWithClient(<SavedJobsPage />)

    expect(await screen.findByRole('heading', { name: /no saved roles/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /browse curated jobs/i })).toHaveAttribute('href', '/jobs')
  })

  it('filters saved jobs by keyword and remote toggle', async () => {
    const user = userEvent.setup()
    savedApi.fetchSavedJobs.mockResolvedValue(mockSavedJobs)
    renderWithClient(<SavedJobsPage />)

    expect(await screen.findByText('Senior Fullstack Dev')).toBeInTheDocument()
    expect(screen.getByText('Site Reliability Engineer')).toBeInTheDocument()

    // Search by title
    const searchInput = screen.getByPlaceholderText(/search saved roles/i)
    await user.type(searchInput, 'Apex')

    expect(screen.getByText('Senior Fullstack Dev')).toBeInTheDocument()
    expect(screen.queryByText('Site Reliability Engineer')).not.toBeInTheDocument()

    await user.clear(searchInput)
    expect(screen.getByText('Site Reliability Engineer')).toBeInTheDocument()

    // Remote filter chip toggle
    const remoteFilter = screen.getByRole('checkbox', { name: /remote only/i })
    await user.click(remoteFilter)

    expect(screen.getByText('Senior Fullstack Dev')).toBeInTheDocument()
    expect(screen.queryByText('Site Reliability Engineer')).not.toBeInTheDocument()
  })

  it('opens QuickApplyModal when Quick Apply button is clicked', async () => {
    const user = userEvent.setup()
    savedApi.fetchSavedJobs.mockResolvedValue(mockSavedJobs)
    renderWithClient(<SavedJobsPage />)

    expect(await screen.findByText('Senior Fullstack Dev')).toBeInTheDocument()

    const quickApplyButtons = screen.getAllByRole('button', { name: /quick apply/i })
    await user.click(quickApplyButtons[0])

    expect(screen.getByRole('dialog', { name: /quick apply/i })).toBeInTheDocument()
    expect(screen.getByText('maya-resume.pdf')).toBeInTheDocument()
  })
})
