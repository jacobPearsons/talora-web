import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminEmployersPage from '../page'
import AdminEmployerDetailPage from '../[id]/page'
import type { AdminEmployer } from '@/features/admin/types'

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

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'emp-1' }),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}))

const adminApi = vi.hoisted(() => ({
  fetchAdminEmployers: vi.fn(),
  fetchAdminEmployerById: vi.fn(),
  createAdminEmployer: vi.fn(),
  updateAdminEmployer: vi.fn(),
  verifyAdminEmployer: vi.fn(),
  declineAdminEmployer: vi.fn(),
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
    industry: 'Engineering',
    size: '50-100',
    location: 'San Francisco, CA',
    contactName: 'Marcus Vance',
    contactEmail: 'marcus@northwindlabs.com',
    verificationStatus: 'LEAD',
    verificationChecklist: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    _count: { jobs: 2, inquiries: 1 },
    jobs: [
      {
        id: 'job-1',
        title: 'Staff Systems Engineer',
        slug: 'staff-systems-engineer',
        employerId: 'emp-1',
        location: 'San Francisco, CA',
        remote: true,
        category: 'Engineering',
        seniority: 'Staff',
        employmentType: 'Full-time',
        currency: 'USD',
        tags: [],
        description: 'Role description',
        requirements: [],
        responsibilities: [],
        status: 'PUBLISHED',
        featured: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        employer: { id: 'emp-1', name: 'Northwind Labs', slug: 'northwind-labs' },
      },
    ],
  },
  {
    id: 'emp-2',
    name: 'Apex Bio',
    slug: 'apex-bio',
    website: 'https://apexbio.com',
    industry: 'Biotech',
    size: '10-50',
    location: 'Boston, MA',
    contactName: 'Sarah Connor',
    contactEmail: 'sarah@apexbio.com',
    verificationStatus: 'VERIFIED',
    verificationChecklist: {
      registrationChecked: true,
      domainVerified: true,
      referencesChecked: true,
      interviewCompleted: true,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    _count: { jobs: 0, inquiries: 0 },
  },
]

describe('Employer CRM & 4-Point Verification', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authState.user = {
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@talora.local',
      role: 'admin',
    }
    adminApi.fetchAdminEmployers.mockResolvedValue(mockEmployers)
    adminApi.fetchAdminEmployerById.mockResolvedValue(mockEmployers[0])
    adminApi.verifyAdminEmployer.mockResolvedValue({
      ...mockEmployers[0],
      verificationStatus: 'VERIFIED',
    })
    adminApi.declineAdminEmployer.mockResolvedValue({
      ...mockEmployers[0],
      verificationStatus: 'DECLINED',
    })
  })

  it('renders employer directory table with verification badges and counts', async () => {
    renderWithClient(<AdminEmployersPage />)

    expect(await screen.findByText('Northwind Labs')).toBeInTheDocument()
    expect(screen.getByText('Apex Bio')).toBeInTheDocument()
    expect(screen.getByText('marcus@northwindlabs.com')).toBeInTheDocument()
    expect(screen.getByText('sarah@apexbio.com')).toBeInTheDocument()
  })

  it('filters employers using status tabs and search input', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminEmployersPage />)

    expect(await screen.findByText('Northwind Labs')).toBeInTheDocument()

    // Filter by search input
    const searchInput = screen.getByLabelText(/search employers/i)
    await user.type(searchInput, 'Apex')

    expect(screen.getByText('Apex Bio')).toBeInTheDocument()
    expect(screen.queryByText('Northwind Labs')).not.toBeInTheDocument()

    // Clear search
    await user.clear(searchInput)
    expect(screen.getByText('Northwind Labs')).toBeInTheDocument()
  })

  it('renders employer detail view with contact and 4-point verification checklist', async () => {
    renderWithClient(<AdminEmployerDetailPage />)

    expect(await screen.findByRole('heading', { name: 'Northwind Labs' })).toBeInTheDocument()
    expect(screen.getByText('Marcus Vance')).toBeInTheDocument()
    expect(screen.getByText('Business Registration')).toBeInTheDocument()
    expect(screen.getByText('Domain Ownership')).toBeInTheDocument()
    expect(screen.getByText('Reference Check')).toBeInTheDocument()
    expect(screen.getByText('Intro Call')).toBeInTheDocument()
  })

  it('completes 4-point verification and submits verification to API', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminEmployerDetailPage />)

    expect(await screen.findByText('Business Registration')).toBeInTheDocument()

    // Check all 4 checklist checkboxes
    const checkboxes = screen.getAllByRole('checkbox')
    for (const checkbox of checkboxes) {
      if (!(checkbox as HTMLInputElement).checked) {
        await user.click(checkbox)
      }
    }

    const verifyBtn = screen.getByRole('button', { name: /verify employer/i })
    expect(verifyBtn).not.toBeDisabled()
    await user.click(verifyBtn)

    await waitFor(() => {
      expect(adminApi.verifyAdminEmployer).toHaveBeenCalledWith(
        'emp-1',
        expect.objectContaining({
          registrationChecked: true,
          domainVerified: true,
          referencesChecked: true,
          interviewCompleted: true,
        }),
      )
    })
  })

  it('declines employer with required reason', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminEmployerDetailPage />)

    expect(await screen.findByText('Business Registration')).toBeInTheDocument()

    const declineBtn = screen.getByRole('button', { name: /decline employer/i })
    await user.click(declineBtn)

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toBeInTheDocument()
    const textarea = screen.getByLabelText(/reason for declining/i)
    await user.type(textarea, 'Unresponsive to intro call verification requests.')

    const confirmDecline = screen.getAllByRole('button', { name: /decline employer/i })[1]
    await user.click(confirmDecline)

    await waitFor(() => {
      expect(adminApi.declineAdminEmployer).toHaveBeenCalledWith(
        'emp-1',
        'Unresponsive to intro call verification requests.',
      )
    })
  })

  it('supports "Verify All 4 Criteria & Approve" bulk action with audit notes', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminEmployerDetailPage />)

    expect(await screen.findByText('Business Registration')).toBeInTheDocument()

    const notesInput = screen.getByLabelText(/decision justification & audit notes/i)
    await user.type(notesInput, 'Entity registered in DE registry, verified video call on Nov 10.')

    const bulkApproveBtn = screen.getByRole('button', {
      name: /verify all 4 criteria & approve/i,
    })
    await user.click(bulkApproveBtn)

    await waitFor(() => {
      expect(adminApi.verifyAdminEmployer).toHaveBeenCalledWith(
        'emp-1',
        expect.objectContaining({
          registrationChecked: true,
          domainVerified: true,
          referencesChecked: true,
          interviewCompleted: true,
          notes: expect.stringContaining('Entity registered in DE registry'),
        }),
      )
    })
  })

  it('renders direct preview website link button with secure rel attributes', async () => {
    renderWithClient(<AdminEmployerDetailPage />)

    const previewLink = await screen.findByRole('link', {
      name: /preview northwind labs website/i,
    })
    expect(previewLink).toHaveAttribute('href', 'https://northwindlabs.com')
    expect(previewLink).toHaveAttribute('target', '_blank')
    expect(previewLink).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('disables mutation actions for viewer role', async () => {
    authState.user = {
      id: 'viewer-1',
      name: 'Viewer Staff',
      email: 'viewer@talora.local',
      role: 'viewer' as const,
    }

    renderWithClient(<AdminEmployersPage />)

    expect(await screen.findByText('Northwind Labs')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /add employer/i })).not.toBeInTheDocument()
  })
})
