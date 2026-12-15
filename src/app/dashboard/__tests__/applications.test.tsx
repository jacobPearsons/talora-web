import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ApplicationsPage from '../applications/page'
import type { Application } from '@/lib/api/types'

const appsApi = vi.hoisted(() => ({
  fetchMyApplications: vi.fn(),
  withdrawApplication: vi.fn(),
}))

vi.mock('@/features/applications/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/applications/api')>()
  return { ...actual, ...appsApi }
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
  coverLetter: 'A note about my background.',
  portfolioUrl: null,
  resumePath: null,
  resumeFileName: 'resume-2026.pdf',
  status: 'RECEIVED',
  submittedAt: '2026-10-12T10:00:00.000Z',
  updatedAt: '2026-10-12T10:00:00.000Z',
  job: {
    id: 'job-1',
    slug: 'founding-engineer',
    title: 'Founding Engineer',
    location: 'Remote',
    status: 'PUBLISHED',
    employer: { name: 'Vanguard Dynamics', logoUrl: null },
  },
}

describe('ApplicationsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    appsApi.fetchMyApplications.mockReset()
    appsApi.withdrawApplication.mockReset()
  })

  it('renders an empty state when the seeker has no applications', async () => {
    appsApi.fetchMyApplications.mockResolvedValue([])
    renderWithClient(<ApplicationsPage />)

    expect(await screen.findByRole('heading', { name: /no applications yet/i })).toBeInTheDocument()
    expect(
      screen.getByText(/you haven't submitted any applications yet/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /explore curated jobs/i })).toHaveAttribute(
      'href',
      '/jobs',
    )
  })

  it('renders submitted applications with status chips', async () => {
    appsApi.fetchMyApplications.mockResolvedValue([mockApp])
    renderWithClient(<ApplicationsPage />)

    expect(await screen.findByText('Founding Engineer')).toBeInTheDocument()
    expect(screen.getByText('Received')).toBeInTheDocument()
    expect(screen.getByText(/Vanguard Dynamics · Remote/i)).toBeInTheDocument()
    expect(screen.getByText(/resume-2026.pdf/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /withdraw/i })).toBeInTheDocument()
  })

  it('shows confirmation prompt before withdrawing an application', async () => {
    const user = userEvent.setup()
    appsApi.fetchMyApplications.mockResolvedValue([mockApp])
    appsApi.withdrawApplication.mockResolvedValue({
      ...mockApp,
      status: 'WITHDRAWN',
    })

    renderWithClient(<ApplicationsPage />)

    const withdrawBtn = await screen.findByRole('button', { name: /^withdraw$/i })
    await user.click(withdrawBtn)

    expect(screen.getByRole('region', { name: /confirm withdrawal/i })).toBeInTheDocument()
    expect(screen.getByText(/are you sure you want to withdraw/i)).toBeInTheDocument()

    const confirmBtn = screen.getByRole('button', { name: /yes, withdraw/i })
    await user.click(confirmBtn)

    await waitFor(() =>
      expect(appsApi.withdrawApplication).toHaveBeenCalledWith('app-1'),
    )
  })

  it('renders application hiring stage progress stepper and allows tab filtering', async () => {
    const user = userEvent.setup()
    const interviewApp: Application = {
      ...mockApp,
      id: 'app-2',
      status: 'INTERVIEWING',
      job: {
        ...mockApp.job,
        id: 'job-2',
        title: 'Lead Architect',
      },
    }

    appsApi.fetchMyApplications.mockResolvedValue([mockApp, interviewApp])
    renderWithClient(<ApplicationsPage />)

    expect(await screen.findByText('Founding Engineer')).toBeInTheDocument()
    expect(screen.getByText('Lead Architect')).toBeInTheDocument()

    // Stepper is rendered
    const navs = screen.getAllByRole('navigation', { name: /application hiring progress/i })
    expect(navs.length).toBe(2)

    // Filter tabs exist
    const interviewsTab = screen.getByRole('tab', { name: /interviews/i })
    await user.click(interviewsTab)

    expect(screen.getByText('Lead Architect')).toBeInTheDocument()
    expect(screen.queryByText('Founding Engineer')).not.toBeInTheDocument()
  })
})
