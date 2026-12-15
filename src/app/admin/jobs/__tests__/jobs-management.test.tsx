import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminJobsPage from '../page'
import { JobComposerForm } from '@/components/admin/JobComposerForm'
import type { AdminEmployer, AdminJob } from '@/features/admin/types'

const authState = vi.hoisted(() => ({
  user: {
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@talora.local',
    role: 'admin' as string,
  },
  loading: false,
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

const mockRouter = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  useParams: () => ({ id: 'job-1' }),
  useSearchParams: () => new URLSearchParams(),
}))

const adminApi = vi.hoisted(() => ({
  fetchAdminJobs: vi.fn(),
  fetchAdminJobById: vi.fn(),
  createAdminJob: vi.fn(),
  updateAdminJob: vi.fn(),
  publishAdminJob: vi.fn(),
  unpublishAdminJob: vi.fn(),
  closeAdminJob: vi.fn(),
  deleteAdminJob: vi.fn(),
  fetchAdminEmployers: vi.fn(),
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

const mockEmployers: AdminEmployer[] = [
  {
    id: 'emp-1',
    name: 'Northwind Labs',
    slug: 'northwind-labs',
    website: 'https://northwindlabs.com',
    contactName: 'Marcus Vance',
    contactEmail: 'marcus@northwindlabs.com',
    verificationStatus: 'VERIFIED',
    verificationChecklist: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

const mockJobs: AdminJob[] = [
  {
    id: 'job-1',
    title: 'Staff Systems Engineer',
    slug: 'staff-systems-engineer',
    employerId: 'emp-1',
    employer: { id: 'emp-1', name: 'Northwind Labs', slug: 'northwind-labs' },
    location: 'San Francisco, CA',
    remote: true,
    category: 'Software Engineering',
    seniority: 'Staff / Principal',
    employmentType: 'Full-time',
    salaryMin: 180000,
    salaryMax: 230000,
    currency: 'USD',
    tags: ['Go', 'Kubernetes'],
    description: 'We are seeking an experienced staff engineer to build high-scale infrastructure.',
    requirements: ['5+ years Go', 'Distributed systems background'],
    responsibilities: ['Architecture oversight'],
    status: 'PUBLISHED',
    featured: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'job-2',
    title: 'Lead Product Designer',
    slug: 'lead-product-designer',
    employerId: 'emp-1',
    employer: { id: 'emp-1', name: 'Northwind Labs', slug: 'northwind-labs' },
    location: 'Remote',
    remote: true,
    category: 'Product & Design',
    seniority: 'Lead',
    employmentType: 'Full-time',
    salaryMin: 150000,
    salaryMax: 190000,
    currency: 'USD',
    tags: ['Figma', 'Design Systems'],
    description: 'Shape our core member experience with craftsman-level attention to detail.',
    requirements: ['Figma mastery', 'Portfolio showing end-to-end design'],
    responsibilities: [],
    status: 'DRAFT',
    featured: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

describe('Curated Jobs Management & Job Composer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authState.user = {
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@talora.local',
      role: 'admin',
    }
    adminApi.fetchAdminJobs.mockResolvedValue(mockJobs)
    adminApi.fetchAdminJobById.mockResolvedValue(mockJobs[0])
    adminApi.fetchAdminEmployers.mockResolvedValue(mockEmployers)
    adminApi.publishAdminJob.mockResolvedValue({ ...mockJobs[1], status: 'PUBLISHED' })
    adminApi.unpublishAdminJob.mockResolvedValue({ ...mockJobs[0], status: 'DRAFT' })
    adminApi.closeAdminJob.mockResolvedValue({ ...mockJobs[0], status: 'CLOSED' })
    adminApi.createAdminJob.mockResolvedValue({
      ...mockJobs[0],
      id: 'job-3',
      title: 'Senior Data Engineer',
      status: 'DRAFT',
    })
  })

  it('renders curated jobs list with role, employer, and status chips', async () => {
    renderWithClient(<AdminJobsPage />)

    expect(await screen.findByText('Staff Systems Engineer')).toBeInTheDocument()
    expect(screen.getByText('Lead Product Designer')).toBeInTheDocument()
    expect(screen.getAllByText('Northwind Labs').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Published').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Draft').length).toBeGreaterThanOrEqual(1)
  })

  it('filters curated jobs by search query', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminJobsPage />)

    expect(await screen.findByText('Staff Systems Engineer')).toBeInTheDocument()

    const searchInput = screen.getByLabelText(/search jobs/i)
    await user.type(searchInput, 'Designer')

    expect(screen.getByText('Lead Product Designer')).toBeInTheDocument()
    expect(screen.queryByText('Staff Systems Engineer')).not.toBeInTheDocument()
  })

  it('unpublishes an active job', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminJobsPage />)

    expect(await screen.findByText('Staff Systems Engineer')).toBeInTheDocument()

    const unpublishBtn = screen.getByRole('button', { name: /^unpublish$/i })
    await user.click(unpublishBtn)

    await waitFor(() => {
      expect(adminApi.unpublishAdminJob).toHaveBeenCalledWith('job-1')
    })
  })

  it('publishes a draft job', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminJobsPage />)

    expect(await screen.findByText('Lead Product Designer')).toBeInTheDocument()

    const publishBtn = screen.getByRole('button', { name: /^publish$/i })
    await user.click(publishBtn)

    await waitFor(() => {
      expect(adminApi.publishAdminJob).toHaveBeenCalledWith('job-2')
    })
  })

  it('validates mandatory fields in JobComposerForm', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<JobComposerForm />)

    const saveDraftBtn = screen.getByRole('button', { name: /save as draft/i })
    await user.click(saveDraftBtn)

    expect(screen.getByText(/select a verified employer/i)).toBeInTheDocument()
    expect(screen.getByText(/title must be at least 3 characters/i)).toBeInTheDocument()
    expect(adminApi.createAdminJob).not.toHaveBeenCalled()
  })

  it('submits valid job and calls createAdminJob', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<JobComposerForm preselectedEmployerId="emp-1" />)

    await user.type(screen.getByLabelText(/job title/i), 'Senior Data Engineer')
    await user.type(screen.getByLabelText(/location/i), 'San Francisco, CA')
    await user.type(
      screen.getByLabelText(/job description/i),
      'We are looking for a data engineer to scale out our clickstream event platform.',
    )

    const saveDraftBtn = screen.getByRole('button', { name: /save as draft/i })
    await user.click(saveDraftBtn)

    await waitFor(() => {
      expect(adminApi.createAdminJob).toHaveBeenCalledWith(
        expect.objectContaining({
          employerId: 'emp-1',
          title: 'Senior Data Engineer',
          location: 'San Francisco, CA',
        }),
      )
      expect(mockRouter.push).toHaveBeenCalledWith('/admin/jobs')
    })
  })

  it('toggles live seeker preview island and renders markdown helpers', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(
      <JobComposerForm
        initialData={mockJobs[0]}
        preselectedEmployerId="emp-1"
      />,
    )

    // Markdown helpers add syntax
    const boldBtn = screen.getByRole('button', { name: /b \(bold\)/i })
    await user.click(boldBtn)
    expect(screen.getByLabelText(/job description/i)).toHaveValue(
      mockJobs[0].description + '**bold text**',
    )

    // Switch to preview tab
    const previewTab = screen.getByRole('tab', { name: /live seeker preview/i })
    await user.click(previewTab)

    expect(screen.getByText('Seeker Perspective')).toBeInTheDocument()
    expect(screen.getByText('Northwind Labs')).toBeInTheDocument()
    expect(screen.getByText('Staff Systems Engineer')).toBeInTheDocument()
    expect(screen.getByText('$180,000–$230,000')).toBeInTheDocument()

    // Switch back to edit mode
    const editTab = screen.getByRole('tab', { name: /edit mode/i })
    await user.click(editTab)
    expect(screen.getByLabelText(/job title/i)).toBeInTheDocument()
  })

  it('disables mutation controls for viewer role', async () => {
    authState.user = {
      id: 'viewer-1',
      name: 'Viewer Staff',
      email: 'viewer@talora.local',
      role: 'viewer' as string,
    }

    renderWithClient(<AdminJobsPage />)

    expect(await screen.findByText('Staff Systems Engineer')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /compose job/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^unpublish$/i })).not.toBeInTheDocument()
  })
})
