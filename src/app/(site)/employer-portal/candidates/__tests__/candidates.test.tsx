import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import EmployerCandidatesPage from '../page'
import * as employersApi from '@/features/employers/api'
import * as authProvider from '@/lib/auth-provider'
import type { EmployerPortalData } from '@/features/employers/api'

vi.mock('@/features/employers/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/employers/api')>()
  return {
    ...actual,
    fetchEmployerCandidates: vi.fn(),
    updateCandidateStatus: vi.fn(),
    scheduleCandidateInterview: vi.fn(),
  }
})

vi.mock('@/lib/auth-provider', () => ({
  useAuth: vi.fn(),
}))

vi.mock('@/lib/toast-provider', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}))

vi.mock('@/features/evaluations/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/evaluations/api')>()
  return {
    ...actual,
    fetchEvaluations: vi.fn().mockResolvedValue([]),
    submitEvaluation: vi.fn(),
  }
})

vi.mock('next/navigation', () => ({
  usePathname: () => '/employer-portal/candidates',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}))

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockPortalData: EmployerPortalData = {
  employer: {
    id: 'emp-acme',
    name: 'Acme Architecture Labs',
    slug: 'acme-labs',
    logoUrl: null,
    contactName: 'Alice Director',
    contactEmail: 'alice@acmelabs.com',
    verificationStatus: 'VERIFIED',
  },
  candidates: [
    {
      id: 'app-1',
      applicantName: 'Bob Candidate',
      applicantEmail: 'bob@example.com',
      applicantPhone: '+1 555-0199',
      coverLetter: 'I have 8 years building distributed storage clusters and scaling Cassandra.',
      portfolioUrl: 'https://bob.codes',
      resumePath: '/resumes/bob.pdf',
      resumeFileName: 'Bob_Resume.pdf',
      status: 'SHORTLISTED',
      submittedAt: '2026-02-01T10:00:00Z',
      job: {
        id: 'job-1',
        title: 'Principal Distributed Systems Engineer',
        slug: 'principal-distributed-systems',
      },
    },
    {
      id: 'app-2',
      applicantName: 'Chloe Williams',
      applicantEmail: 'chloe@example.com',
      applicantPhone: null,
      coverLetter: 'Passionate about type safety, compilers, and reliable backend infrastructure.',
      portfolioUrl: null,
      resumePath: null,
      resumeFileName: null,
      status: 'RECEIVED',
      submittedAt: '2026-02-03T14:30:00Z',
      job: {
        id: 'job-2',
        title: 'Senior Rust Engineer',
        slug: 'senior-rust-engineer',
      },
    },
    {
      id: 'app-3',
      applicantName: 'Dev Onsite',
      applicantEmail: 'dev@example.com',
      applicantPhone: null,
      coverLetter: 'Excited about systems programming and platform reliability.',
      portfolioUrl: null,
      resumePath: null,
      resumeFileName: null,
      status: 'INTERVIEWING',
      submittedAt: '2026-02-05T09:00:00Z',
      job: {
        id: 'job-1',
        title: 'Principal Distributed Systems Engineer',
        slug: 'principal-distributed-systems',
      },
    },
  ],
}

describe('Employer Candidate Portal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders sign-in prompt when unauthenticated', () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: null,
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })

    renderWithClient(<EmployerCandidatesPage />)

    expect(screen.getByText('Employer Sign-In Required')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute(
      'href',
      '/login?next=/employer-portal/candidates',
    )
  })

  it('renders access denial when user is not linked to a verified employer', async () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: {
        id: 'user-seeker',
        email: 'random@seeker.local',
        role: 'seeker',
        name: 'Regular Seeker',
      },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })

    const forbiddenError = new Error('Your account is not associated with a verified employer')
    Object.assign(forbiddenError, { status: 403 })
    vi.mocked(employersApi.fetchEmployerCandidates).mockRejectedValue(forbiddenError)

    renderWithClient(<EmployerCandidatesPage />)

    await waitFor(() => {
      expect(screen.getByText('Employer Verification Required')).toBeInTheDocument()
    })

    expect(screen.getByText(/random@seeker.local/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Employer Verification Overview' })).toHaveAttribute(
      'href',
      '/employers',
    )
  })

  it('renders candidates table and stats for verified employer', async () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: {
        id: 'user-employer',
        email: 'alice@acmelabs.com',
        role: 'seeker',
        name: 'Alice Director',
      },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(employersApi.fetchEmployerCandidates).mockResolvedValue(mockPortalData)

    renderWithClient(<EmployerCandidatesPage />)

    await waitFor(() => {
      expect(screen.getByText('Acme Architecture Labs')).toBeInTheDocument()
    })

    expect(screen.getByText('Verified Employer')).toBeInTheDocument()
    expect(screen.getByText('Bob Candidate')).toBeInTheDocument()
    expect(screen.getByText('Chloe Williams')).toBeInTheDocument()
    expect(
      screen.getAllByText('Principal Distributed Systems Engineer').length,
    ).toBeGreaterThan(0)
  })

  it('filters candidates by search input', async () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: {
        id: 'user-employer',
        email: 'alice@acmelabs.com',
        role: 'seeker',
        name: 'Alice Director',
      },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(employersApi.fetchEmployerCandidates).mockResolvedValue(mockPortalData)

    renderWithClient(<EmployerCandidatesPage />)

    await waitFor(() => {
      expect(screen.getByText('Bob Candidate')).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText(/search candidates/i)
    fireEvent.change(searchInput, { target: { value: 'Chloe' } })

    expect(screen.queryByText('Bob Candidate')).not.toBeInTheDocument()
    expect(screen.getByText('Chloe Williams')).toBeInTheDocument()
  })

  it('opens candidate review drawer with cover letter and resume download', async () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: {
        id: 'user-employer',
        email: 'alice@acmelabs.com',
        role: 'seeker',
        name: 'Alice Director',
      },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(employersApi.fetchEmployerCandidates).mockResolvedValue(mockPortalData)

    renderWithClient(<EmployerCandidatesPage />)

    await waitFor(() => {
      expect(screen.getByText('Bob Candidate')).toBeInTheDocument()
    })

    const reviewButtons = screen.getAllByRole('button', { name: 'Review' })
    fireEvent.click(reviewButtons[0])

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(
      screen.getByText(/I have 8 years building distributed storage clusters/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /download cv/i })).toHaveAttribute(
      'href',
      '/api/employer-portal/candidates/app-1/resume',
    )
    expect(
      screen.getByText('Read-only candidate preview for verified employers'),
    ).toBeInTheDocument()
  })

  it('toggles between list and board views', async () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: {
        id: 'user-employer',
        email: 'alice@acmelabs.com',
        role: 'seeker',
        name: 'Alice Director',
      },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(employersApi.fetchEmployerCandidates).mockResolvedValue(mockPortalData)

    renderWithClient(<EmployerCandidatesPage />)

    await waitFor(() => {
      expect(screen.getByText('Bob Candidate')).toBeInTheDocument()
    })

    const listToggle = screen.getByRole('button', { name: 'List' })
    const boardToggle = screen.getByRole('button', { name: 'Board' })
    expect(listToggle).toHaveAttribute('aria-pressed', 'true')
    expect(boardToggle).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(boardToggle)

    expect(boardToggle).toHaveAttribute('aria-pressed', 'true')
    expect(listToggle).toHaveAttribute('aria-pressed', 'false')
    const interviewing = screen.getByRole('region', { name: /interviewing stage/i })
    expect(within(interviewing).getByText('Dev Onsite')).toBeInTheDocument()

    fireEvent.click(listToggle)
    expect(listToggle).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('columnheader', { name: 'Applied Position' })).toBeInTheDocument()
  })

  it('exposes a same-origin CSV export link', async () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: {
        id: 'user-employer',
        email: 'alice@acmelabs.com',
        role: 'seeker',
        name: 'Alice Director',
      },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(employersApi.fetchEmployerCandidates).mockResolvedValue(mockPortalData)

    renderWithClient(<EmployerCandidatesPage />)

    await waitFor(() => {
      expect(screen.getByText('Bob Candidate')).toBeInTheDocument()
    })

    expect(
      screen.getByRole('link', { name: /export candidates as csv/i }),
    ).toHaveAttribute('href', '/api/employer-portal/candidates/export')
  })

  it('filters candidates by the expanded status list', async () => {
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: {
        id: 'user-employer',
        email: 'alice@acmelabs.com',
        role: 'seeker',
        name: 'Alice Director',
      },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(employersApi.fetchEmployerCandidates).mockResolvedValue(mockPortalData)

    renderWithClient(<EmployerCandidatesPage />)

    await waitFor(() => {
      expect(screen.getByText('Bob Candidate')).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText(/filter by application status/i), {
      target: { value: 'INTERVIEWING' },
    })

    expect(screen.queryByText('Bob Candidate')).not.toBeInTheDocument()
    expect(screen.getByText('Dev Onsite')).toBeInTheDocument()
  })
})
