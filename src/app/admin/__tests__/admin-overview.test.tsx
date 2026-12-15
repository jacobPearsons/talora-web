import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminOverviewPage from '../page'
import type {
  AdminApplication,
  AdminEmployer,
  AdminJob,
  EmployerInquiry,
} from '@/features/admin/types'

const adminApi = vi.hoisted(() => ({
  fetchAdminInquiries: vi.fn(),
  fetchAdminEmployers: vi.fn(),
  fetchAdminJobs: vi.fn(),
  fetchAdminApplications: vi.fn(),
}))

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>()
  return { ...actual, ...adminApi }
})

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockInquiries: EmployerInquiry[] = [
  {
    id: 'inq-1',
    companyName: 'Acme Corp',
    contactName: 'Alice Smith',
    contactEmail: 'alice@acme.com',
    contactPhone: '555-0100',
    website: 'https://acme.com',
    roleTitle: 'Senior Frontend Engineer',
    hiringNeed: 'Looking for senior talent',
    headcount: 2,
    location: 'Remote',
    status: 'NEW',
    notes: null,
    createdAt: '2026-10-20T10:00:00.000Z',
    updatedAt: '2026-10-20T10:00:00.000Z',
  },
  {
    id: 'inq-2',
    companyName: 'Beta Inc',
    contactName: 'Bob Jones',
    contactEmail: 'bob@beta.com',
    contactPhone: null,
    website: 'https://beta.com',
    roleTitle: 'Engineering Manager',
    hiringNeed: 'Leadership role',
    headcount: 1,
    location: 'New York, NY',
    status: 'NEW',
    notes: null,
    createdAt: '2026-10-21T12:00:00.000Z',
    updatedAt: '2026-10-21T12:00:00.000Z',
  },
  {
    id: 'inq-3',
    companyName: 'Gamma Labs',
    contactName: 'Charlie Brown',
    contactEmail: 'charlie@gamma.io',
    contactPhone: null,
    website: 'https://gamma.io',
    roleTitle: 'Product Designer',
    hiringNeed: 'Brand redesign',
    headcount: 1,
    location: 'San Francisco, CA',
    status: 'NEW',
    notes: null,
    createdAt: '2026-10-22T09:00:00.000Z',
    updatedAt: '2026-10-22T09:00:00.000Z',
  },
  {
    id: 'inq-4',
    companyName: 'Delta Systems',
    contactName: 'Diana Prince',
    contactEmail: 'diana@delta.org',
    contactPhone: null,
    website: 'https://delta.org',
    roleTitle: 'Backend Engineer',
    hiringNeed: 'Distributed systems',
    headcount: 3,
    location: 'Remote',
    status: 'CONTACTED',
    notes: null,
    createdAt: '2026-10-18T08:00:00.000Z',
    updatedAt: '2026-10-18T08:00:00.000Z',
  },
  {
    id: 'inq-5',
    companyName: 'Epsilon Tech',
    contactName: 'Ethan Hunt',
    contactEmail: 'ethan@epsilon.dev',
    contactPhone: null,
    website: 'https://epsilon.dev',
    roleTitle: 'DevOps Lead',
    hiringNeed: 'Infra migration',
    headcount: 1,
    location: 'Remote',
    status: 'QUALIFIED',
    notes: null,
    createdAt: '2026-10-19T14:00:00.000Z',
    updatedAt: '2026-10-19T14:00:00.000Z',
  },
  {
    id: 'inq-6',
    companyName: 'Zeta Old Corp',
    contactName: 'Zachary Taylor',
    contactEmail: 'zach@zeta.com',
    contactPhone: null,
    website: 'https://zeta.com',
    roleTitle: 'Intern',
    hiringNeed: 'Old inquiry that should be sliced off',
    headcount: 1,
    location: 'Remote',
    status: 'DECLINED',
    notes: null,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  },
]

const mockEmployers: AdminEmployer[] = [
  {
    id: 'emp-1',
    name: 'Acme Corp',
    slug: 'acme-corp',
    website: 'https://acme.com',
    logoUrl: null,
    industry: 'Technology',
    location: 'San Francisco, CA',
    size: '50-100',
    about: 'Tech company',
    contactName: 'Alice Smith',
    contactEmail: 'alice@acme.com',
    contactPhone: null,
    verificationStatus: 'VERIFIED',
    verificationChecklist: {},
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-10-01T00:00:00.000Z',
  },
  {
    id: 'emp-2',
    name: 'Beta Inc',
    slug: 'beta-inc',
    website: 'https://beta.com',
    logoUrl: null,
    industry: 'Finance',
    location: 'New York, NY',
    size: '10-50',
    about: 'Finance company',
    contactName: 'Bob Jones',
    contactEmail: 'bob@beta.com',
    contactPhone: null,
    verificationStatus: 'VERIFIED',
    verificationChecklist: {},
    createdAt: '2026-10-02T00:00:00.000Z',
    updatedAt: '2026-10-02T00:00:00.000Z',
  },
  {
    id: 'emp-3',
    name: 'Unverified Org',
    slug: 'unverified-org',
    website: 'https://unverified.org',
    logoUrl: null,
    industry: 'Unknown',
    location: 'Remote',
    size: '1-10',
    about: 'Lead lead',
    contactName: 'Charlie',
    contactEmail: 'charlie@unverified.org',
    contactPhone: null,
    verificationStatus: 'LEAD',
    verificationChecklist: {},
    createdAt: '2026-10-03T00:00:00.000Z',
    updatedAt: '2026-10-03T00:00:00.000Z',
  },
]

const mockJobs: AdminJob[] = [
  {
    id: 'job-1',
    slug: 'sr-frontend',
    title: 'Senior Frontend Engineer',
    employerId: 'emp-1',
    employer: { id: 'emp-1', name: 'Acme Corp', slug: 'acme-corp' },
    location: 'Remote',
    remote: true,
    currency: 'USD',
    tags: ['react', 'typescript'],
    category: 'Engineering',
    seniority: 'Senior',
    employmentType: 'Full-time',
    description: 'Senior Frontend role',
    requirements: ['React', 'TS'],
    responsibilities: ['Build UI'],
    status: 'PUBLISHED',
    featured: false,
    createdAt: '2026-10-05T00:00:00.000Z',
    updatedAt: '2026-10-05T00:00:00.000Z',
  },
  {
    id: 'job-2',
    slug: 'em-role',
    title: 'Engineering Manager',
    employerId: 'emp-2',
    employer: { id: 'emp-2', name: 'Beta Inc', slug: 'beta-inc' },
    location: 'New York, NY',
    remote: false,
    currency: 'USD',
    tags: ['management'],
    category: 'Engineering',
    seniority: 'Director',
    employmentType: 'Full-time',
    description: 'Lead engineering',
    requirements: ['Leadership'],
    responsibilities: ['Manage team'],
    status: 'PUBLISHED',
    featured: true,
    createdAt: '2026-10-06T00:00:00.000Z',
    updatedAt: '2026-10-06T00:00:00.000Z',
  },
  {
    id: 'job-3',
    slug: 'draft-job',
    title: 'Draft Job Position',
    employerId: 'emp-1',
    employer: { id: 'emp-1', name: 'Acme Corp', slug: 'acme-corp' },
    location: 'Remote',
    remote: true,
    currency: 'USD',
    tags: ['draft'],
    category: 'Engineering',
    seniority: 'Mid',
    employmentType: 'Full-time',
    description: 'Draft job description',
    requirements: ['TS'],
    responsibilities: ['Help team'],
    status: 'DRAFT',
    featured: false,
    createdAt: '2026-10-07T00:00:00.000Z',
    updatedAt: '2026-10-07T00:00:00.000Z',
  },
]

const mockApplications: AdminApplication[] = [
  {
    id: 'app-1',
    jobId: 'job-1',
    job: {
      id: 'job-1',
      slug: 'sr-frontend',
      title: 'Senior Frontend Engineer',
      employer: { id: 'emp-1', name: 'Acme Corp' },
    },
    applicantName: 'Applicant One',
    applicantEmail: 'app1@example.com',
    applicantPhone: null,
    coverLetter: 'Hello',
    status: 'RECEIVED',
    submittedAt: '2026-10-15T00:00:00.000Z',
    updatedAt: '2026-10-15T00:00:00.000Z',
  },
  {
    id: 'app-2',
    jobId: 'job-1',
    job: {
      id: 'job-1',
      slug: 'sr-frontend',
      title: 'Senior Frontend Engineer',
      employer: { id: 'emp-1', name: 'Acme Corp' },
    },
    applicantName: 'Applicant Two',
    applicantEmail: 'app2@example.com',
    applicantPhone: null,
    coverLetter: 'Hi there',
    status: 'RECEIVED',
    submittedAt: '2026-10-16T00:00:00.000Z',
    updatedAt: '2026-10-16T00:00:00.000Z',
  },
  {
    id: 'app-3',
    jobId: 'job-2',
    job: {
      id: 'job-2',
      slug: 'em-role',
      title: 'Engineering Manager',
      employer: { id: 'emp-2', name: 'Beta Inc' },
    },
    applicantName: 'Applicant Three',
    applicantEmail: 'app3@example.com',
    applicantPhone: null,
    coverLetter: 'Cover letter',
    status: 'SHORTLISTED',
    submittedAt: '2026-10-17T00:00:00.000Z',
    updatedAt: '2026-10-17T00:00:00.000Z',
  },
]

describe('AdminOverviewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    adminApi.fetchAdminInquiries.mockReset()
    adminApi.fetchAdminEmployers.mockReset()
    adminApi.fetchAdminJobs.mockReset()
    adminApi.fetchAdminApplications.mockReset()
  })

  it('renders loading skeleton state when queries are pending', () => {
    adminApi.fetchAdminInquiries.mockReturnValue(new Promise(() => {}))
    adminApi.fetchAdminEmployers.mockReturnValue(new Promise(() => {}))
    adminApi.fetchAdminJobs.mockReturnValue(new Promise(() => {}))
    adminApi.fetchAdminApplications.mockReturnValue(new Promise(() => {}))

    const { container } = renderWithClient(<AdminOverviewPage />)

    expect(screen.getByTestId('admin-overview-skeleton')).toBeInTheDocument()
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0)
  })

  it('renders quick action navigation links with correct destinations', async () => {
    adminApi.fetchAdminInquiries.mockResolvedValue([])
    adminApi.fetchAdminEmployers.mockResolvedValue([])
    adminApi.fetchAdminJobs.mockResolvedValue([])
    adminApi.fetchAdminApplications.mockResolvedValue([])

    renderWithClient(<AdminOverviewPage />)

    const composeJobLink = screen.getByRole('link', { name: /compose job/i })
    expect(composeJobLink).toHaveAttribute('href', '/admin/jobs/new')

    const addEmployerLink = screen.getByRole('link', { name: /add employer/i })
    expect(addEmployerLink).toHaveAttribute('href', '/admin/employers')

    const triageInquiriesLink = screen.getByRole('link', { name: /triage inquiries/i })
    expect(triageInquiriesLink).toHaveAttribute('href', '/admin/inquiries')
  })

  it('calculates and displays correct metric cards counts and navigation links', async () => {
    adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
    adminApi.fetchAdminEmployers.mockResolvedValue(mockEmployers)
    adminApi.fetchAdminJobs.mockResolvedValue(mockJobs)
    adminApi.fetchAdminApplications.mockResolvedValue(mockApplications)

    renderWithClient(<AdminOverviewPage />)

    // Wait for data to load
    expect(await screen.findByText('New Inquiries')).toBeInTheDocument()

    // Inquiries: 3 NEW out of 6
    const newInquiriesLink = screen.getByRole('link', { name: /new inquiries/i })
    expect(newInquiriesLink).toHaveAttribute('href', '/admin/inquiries')
    expect(newInquiriesLink).toHaveTextContent('3')

    // Employers: 2 VERIFIED out of 3
    const verifiedEmployersLink = screen.getByRole('link', { name: /verified employers/i })
    expect(verifiedEmployersLink).toHaveAttribute('href', '/admin/employers')
    expect(verifiedEmployersLink).toHaveTextContent('2')

    // Jobs: 2 PUBLISHED out of 3
    const publishedJobsLink = screen.getByRole('link', { name: /published jobs/i })
    expect(publishedJobsLink).toHaveAttribute('href', '/admin/jobs')
    expect(publishedJobsLink).toHaveTextContent('2')

    // Applications: 2 RECEIVED out of 3
    const receivedAppsLink = screen.getByRole('link', { name: /applications received/i })
    expect(receivedAppsLink).toHaveAttribute('href', '/admin/applications')
    expect(receivedAppsLink).toHaveTextContent('2')
  })

  it('renders latest 5 recent inquiries with company, contact, role title, submitted date, and status badge', async () => {
    adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
    adminApi.fetchAdminEmployers.mockResolvedValue(mockEmployers)
    adminApi.fetchAdminJobs.mockResolvedValue(mockJobs)
    adminApi.fetchAdminApplications.mockResolvedValue(mockApplications)

    renderWithClient(<AdminOverviewPage />)

    expect(await screen.findByText('Recent Inquiries')).toBeInTheDocument()

    // 5 most recent inquiries by date: Gamma Labs, Beta Inc, Acme Corp, Epsilon Tech, Delta Systems
    expect(screen.getAllByText('Gamma Labs').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Charlie Brown')).toBeInTheDocument()
    expect(screen.getByText('charlie@gamma.io')).toBeInTheDocument()
    expect(screen.getByText('Product Designer')).toBeInTheDocument()

    expect(screen.getAllByText('Beta Inc').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Bob Jones')).toBeInTheDocument()
    expect(screen.getByText('bob@beta.com')).toBeInTheDocument()
    expect(screen.getByText('Engineering Manager')).toBeInTheDocument()

    expect(screen.getAllByText('Acme Corp').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Alice Smith')).toBeInTheDocument()
    expect(screen.getByText('alice@acme.com')).toBeInTheDocument()
    expect(screen.getByText('Senior Frontend Engineer')).toBeInTheDocument()

    expect(screen.getAllByText('Epsilon Tech').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Ethan Hunt')).toBeInTheDocument()
    expect(screen.getByText('ethan@epsilon.dev')).toBeInTheDocument()
    expect(screen.getByText('DevOps Lead')).toBeInTheDocument()

    expect(screen.getAllByText('Delta Systems').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Diana Prince')).toBeInTheDocument()
    expect(screen.getByText('diana@delta.org')).toBeInTheDocument()
    expect(screen.getByText('Backend Engineer')).toBeInTheDocument()

    // 6th oldest inquiry Zeta Old Corp should NOT be in the table
    expect(screen.queryByText('Zeta Old Corp')).not.toBeInTheDocument()

    // Status badges
    expect(screen.getAllByText('New').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Contacted')).toBeInTheDocument()
    expect(screen.getByText('Qualified')).toBeInTheDocument()

    // Table rows have links to /admin/inquiries
    const reviewLinks = screen.getAllByRole('link', { name: /review →/i })
    expect(reviewLinks.length).toBe(5)
    for (const link of reviewLinks) {
      expect(link).toHaveAttribute('href', '/admin/inquiries')
    }
  })

  it('renders priority triage queue with urgent items requiring attention', async () => {
    adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
    adminApi.fetchAdminEmployers.mockResolvedValue(mockEmployers)
    adminApi.fetchAdminJobs.mockResolvedValue(mockJobs)
    adminApi.fetchAdminApplications.mockResolvedValue(mockApplications)

    renderWithClient(<AdminOverviewPage />)

    expect(await screen.findByText('Priority Triage Queue')).toBeInTheDocument()
    expect(screen.getByText(/immediate staff intervention required/i)).toBeInTheDocument()
    expect(screen.getByText('Unverified Org')).toBeInTheDocument()
    expect(screen.getByText('Pending verification')).toBeInTheDocument()
  })

  it('renders guidance empty state when no inquiries exist', async () => {
    adminApi.fetchAdminInquiries.mockResolvedValue([])
    adminApi.fetchAdminEmployers.mockResolvedValue(mockEmployers)
    adminApi.fetchAdminJobs.mockResolvedValue(mockJobs)
    adminApi.fetchAdminApplications.mockResolvedValue(mockApplications)

    renderWithClient(<AdminOverviewPage />)

    expect(await screen.findByText('No inquiries yet')).toBeInTheDocument()
    expect(
      screen.getByText(/when employers reach out through the employer inquiry form/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /view inquiries inbox/i })).toHaveAttribute(
      'href',
      '/admin/inquiries',
    )
  })

  it('renders retryable error state when a query fails and successfully refetches', async () => {
    const user = userEvent.setup()
    adminApi.fetchAdminInquiries.mockRejectedValue(new Error('Network error'))
    adminApi.fetchAdminEmployers.mockResolvedValue([])
    adminApi.fetchAdminJobs.mockResolvedValue([])
    adminApi.fetchAdminApplications.mockResolvedValue([])

    renderWithClient(<AdminOverviewPage />)

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(/could not load admin overview data/i)).toBeInTheDocument()

    const retryBtn = screen.getByRole('button', { name: /retry/i })
    expect(retryBtn).toBeInTheDocument()

    // Resolve on retry
    adminApi.fetchAdminInquiries.mockResolvedValue([])
    await user.click(retryBtn)

    await waitFor(() => {
      expect(adminApi.fetchAdminInquiries).toHaveBeenCalledTimes(2)
      expect(adminApi.fetchAdminEmployers).toHaveBeenCalledTimes(2)
      expect(adminApi.fetchAdminJobs).toHaveBeenCalledTimes(2)
      expect(adminApi.fetchAdminApplications).toHaveBeenCalledTimes(2)
    })
  })
})
