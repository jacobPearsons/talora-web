import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminApplicationsPage from '../page'
import type { AdminApplication } from '@/features/admin/types'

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

const adminApi = vi.hoisted(() => ({
  fetchAdminApplications: vi.fn(),
  fetchAdminApplicationById: vi.fn(),
  updateAdminApplicationStatus: vi.fn(),
  addApplicationNote: vi.fn(),
  fetchAdminJobs: vi.fn(),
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

const mockApplications: AdminApplication[] = [
  {
    id: 'app-1',
    jobId: 'job-1',
    job: {
      id: 'job-1',
      title: 'Staff Systems Engineer',
      slug: 'staff-systems-engineer',
      employer: { id: 'emp-1', name: 'Northwind Labs' },
    },
    applicantName: 'Amara Seeker',
    applicantEmail: 'amara@example.com',
    applicantPhone: '+1 555-0144',
    portfolioUrl: 'https://amara.dev',
    coverLetter: 'I have 7 years of distributed systems experience in Go and Rust.',
    resumePath: '/uploads/resumes/amara.pdf',
    resumeFileName: 'amara-resume.pdf',
    status: 'RECEIVED',
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes: [
      {
        id: 'note-1',
        applicationId: 'app-1',
        author: { id: 'staff-1', name: 'Editorial Reviewer' },
        body: 'Impressive systems background; schedule screening call.',
        createdAt: new Date().toISOString(),
      },
    ],
    _count: { notes: 1 },
  },
  {
    id: 'app-2',
    jobId: 'job-1',
    job: {
      id: 'job-1',
      title: 'Staff Systems Engineer',
      slug: 'staff-systems-engineer',
      employer: { id: 'emp-1', name: 'Northwind Labs' },
    },
    applicantName: 'David Chen',
    applicantEmail: 'david@example.com',
    coverLetter: 'Passionate about infrastructure at scale.',
    status: 'UNDER_REVIEW',
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes: [],
    _count: { notes: 0 },
  },
]

describe('Admin Applications Inbox & Candidate Drawer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authState.user = {
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@talora.local',
      role: 'admin',
    }
    adminApi.fetchAdminApplications.mockResolvedValue(mockApplications)
    adminApi.fetchAdminApplicationById.mockResolvedValue(mockApplications[0])
    adminApi.fetchAdminJobs.mockResolvedValue([
      { id: 'job-1', title: 'Staff Systems Engineer', employer: { name: 'Northwind Labs' } },
    ])
    adminApi.updateAdminApplicationStatus.mockResolvedValue({
      ...mockApplications[0],
      status: 'SHORTLISTED',
    })
    adminApi.addApplicationNote.mockResolvedValue({
      id: 'note-2',
      applicationId: 'app-1',
      body: 'Verified references from prior company.',
      createdAt: new Date().toISOString(),
    })
  })

  it('renders applications table with candidates, roles, and status chips', async () => {
    renderWithClient(<AdminApplicationsPage />)

    expect(await screen.findByText('Amara Seeker')).toBeInTheDocument()
    expect(screen.getByText('David Chen')).toBeInTheDocument()
    expect(screen.getAllByText('Staff Systems Engineer').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Received').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Under Review').length).toBeGreaterThanOrEqual(1)
  })

  it('filters applications by search query', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminApplicationsPage />)

    expect(await screen.findByText('Amara Seeker')).toBeInTheDocument()

    const searchInput = screen.getByLabelText(/search applications/i)
    await user.type(searchInput, 'David')

    expect(screen.getByText('David Chen')).toBeInTheDocument()
    expect(screen.queryByText('Amara Seeker')).not.toBeInTheDocument()
  })

  it('opens candidate drawer and displays details, resume, and cover note', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminApplicationsPage />)

    expect(await screen.findByText('Amara Seeker')).toBeInTheDocument()

    const reviewBtns = screen.getAllByRole('button', { name: /review candidate/i })
    await user.click(reviewBtns[0])

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toBeInTheDocument()
    expect(screen.getByText('I have 7 years of distributed systems experience in Go and Rust.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /download \/ view resume pdf/i })).toHaveAttribute(
      'href',
      '/api/admin/applications/app-1/resume',
    )
    expect(screen.getByText('Impressive systems background; schedule screening call.')).toBeInTheDocument()
  })

  it('transitions application status in the candidate drawer', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminApplicationsPage />)

    expect(await screen.findByText('Amara Seeker')).toBeInTheDocument()

    const reviewBtns = screen.getAllByRole('button', { name: /review candidate/i })
    await user.click(reviewBtns[0])

    const dialog = await screen.findByRole('dialog')
    const shortlistBtn = within(dialog).getByRole('button', { name: /^shortlisted$/i })
    await user.click(shortlistBtn)

    await waitFor(() => {
      expect(adminApi.updateAdminApplicationStatus).toHaveBeenCalledWith('app-1', 'SHORTLISTED')
    })
  })

  it('adds an internal staff note', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminApplicationsPage />)

    expect(await screen.findByText('Amara Seeker')).toBeInTheDocument()

    const reviewBtns = screen.getAllByRole('button', { name: /review candidate/i })
    await user.click(reviewBtns[0])

    expect(await screen.findByRole('dialog')).toBeInTheDocument()

    const noteInput = screen.getByLabelText(/add internal note/i)
    await user.type(noteInput, 'Verified references from prior company.')

    const submitNoteBtn = screen.getByRole('button', { name: /add note/i })
    await user.click(submitNoteBtn)

    await waitFor(() => {
      expect(adminApi.addApplicationNote).toHaveBeenCalledWith(
        'app-1',
        'Verified references from prior company.',
      )
    })
  })

  it('supports batch candidate status transitions with confirmation modal', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminApplicationsPage />)

    expect(await screen.findByText('Amara Seeker')).toBeInTheDocument()

    // Select all candidates using the table header checkbox
    const selectAllCheckbox = screen.getByLabelText(/select all candidates/i)
    await user.click(selectAllCheckbox)

    // Floating batch bar should be visible with count
    expect(screen.getByText(/2 candidates selected/i)).toBeInTheDocument()

    // Click "Advance to Interviewing"
    const advanceBtn = screen.getByRole('button', { name: /advance to interviewing/i })
    await user.click(advanceBtn)

    // Confirmation dialog appears
    const confirmDialog = await screen.findByRole('dialog')
    expect(confirmDialog).toBeInTheDocument()
    expect(screen.getByText(/apply batch status change/i)).toBeInTheDocument()

    // Confirm batch update
    const confirmBtn = screen.getByRole('button', { name: /confirm batch update/i })
    await user.click(confirmBtn)

    await waitFor(() => {
      expect(adminApi.updateAdminApplicationStatus).toHaveBeenCalledWith('app-1', 'SHORTLISTED')
      expect(adminApi.updateAdminApplicationStatus).toHaveBeenCalledWith('app-2', 'SHORTLISTED')
    })

    // Batch bar closes / selection cleared
    expect(screen.queryByText(/2 candidates selected/i)).not.toBeInTheDocument()
  })

  it('handles viewer role with read-only controls in candidate drawer', async () => {
    authState.user = {
      id: 'viewer-1',
      name: 'Viewer Staff',
      email: 'viewer@talora.local',
      role: 'viewer',
    }

    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminApplicationsPage />)

    expect(await screen.findByText('Amara Seeker')).toBeInTheDocument()

    const reviewBtns = screen.getAllByRole('button', { name: /review candidate/i })
    await user.click(reviewBtns[0])

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/read-only \(viewer\)/i)).toBeInTheDocument()
    expect(screen.getByText(/staff notes are read-only for viewer role/i)).toBeInTheDocument()
  })
})
