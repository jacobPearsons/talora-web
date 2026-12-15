import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminInquiriesPage from '../page'
import { ConvertToEmployerModal } from '@/components/admin/ConvertToEmployerModal'
import type { AdminEmployer, EmployerInquiry } from '@/features/admin/types'

const mockAuth = vi.hoisted(() => ({
  user: null as { id: string; name: string; email: string; role: string } | null,
  loading: false,
  logout: vi.fn(),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => mockAuth,
}))

const adminApi = vi.hoisted(() => ({
  fetchAdminInquiries: vi.fn(),
  fetchAdminEmployers: vi.fn(),
  updateInquiry: vi.fn(),
  convertInquiryToEmployer: vi.fn(),
}))

vi.mock('@/features/admin/api', () => adminApi)

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockInquiries: EmployerInquiry[] = [
  {
    id: 'inq-1',
    companyName: 'Acme Robotics',
    contactName: 'Alice Springs',
    contactEmail: 'alice@acme.com',
    contactPhone: '+1-555-0101',
    website: 'https://acme.com',
    roleTitle: 'Senior Platform Engineer',
    hiringNeed: 'We are expanding our core platform robotics team.',
    headcount: 2,
    location: 'Remote, US',
    status: 'NEW',
    notes: 'Initial outreach via partnership portal.',
    createdAt: '2026-11-01T10:00:00Z',
    updatedAt: '2026-11-01T10:00:00Z',
  },
  {
    id: 'inq-2',
    companyName: 'Beta Biosystems',
    contactName: 'Bob Vance',
    contactEmail: 'bob@beta.io',
    contactPhone: '+1-555-0202',
    website: 'https://beta.io',
    roleTitle: 'Computational Biologist',
    hiringNeed: 'Developing algorithms for protein analysis.',
    headcount: 1,
    location: 'Boston, MA',
    status: 'CONTACTED',
    notes: 'Call scheduled with VP of Talent.',
    createdAt: '2026-11-02T14:30:00Z',
    updatedAt: '2026-11-02T14:30:00Z',
  },
  {
    id: 'inq-3',
    companyName: 'Cyberdyne AI',
    contactName: 'Claire Redfield',
    contactEmail: 'claire@cyberdyne.ai',
    contactPhone: null,
    website: 'https://cyberdyne.ai',
    roleTitle: 'AI Research Scientist',
    hiringNeed: 'Frontier AI alignment research team lead.',
    headcount: 1,
    location: 'San Francisco, CA',
    status: 'CONVERTED',
    notes: 'Converted to employer CRM record.',
    employerId: 'emp-cyberdyne',
    createdAt: '2026-10-25T09:15:00Z',
    updatedAt: '2026-10-30T11:00:00Z',
  },
]

const mockConvertedEmployer: AdminEmployer = {
  id: 'emp-acme',
  name: 'Acme Robotics',
  slug: 'acme-robotics',
  contactName: 'Alice Springs',
  contactEmail: 'alice@acme.com',
  website: 'https://acme.com',
  location: 'Remote, US',
  verificationStatus: 'LEAD',
  verificationChecklist: {},
  createdAt: '2026-11-04T12:00:00Z',
  updatedAt: '2026-11-04T12:00:00Z',
}

describe('Employer Inquiries Triage and Conversion', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuth.user = {
      id: 'admin-1',
      name: 'Operations Admin',
      email: 'admin@talora.local',
      role: 'admin',
    }
    mockAuth.loading = false
    adminApi.fetchAdminInquiries.mockReset()
    adminApi.fetchAdminEmployers.mockReset().mockResolvedValue([])
    adminApi.updateInquiry.mockReset()
    adminApi.convertInquiryToEmployer.mockReset()
  })

  describe('Inquiry listing and status filtering', () => {
    it('renders inquiry list with company, contact, role, and status badge', async () => {
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
      renderWithClient(<AdminInquiriesPage />)

      expect(await screen.findByText('Acme Robotics')).toBeInTheDocument()
      expect(screen.getByText('Beta Biosystems')).toBeInTheDocument()
      expect(screen.getByText('Cyberdyne AI')).toBeInTheDocument()

      const rows = screen.getAllByRole('row')
      // Header is rows[0], Acme Robotics is rows[1]
      expect(within(rows[1]).getByText('Acme Robotics')).toBeInTheDocument()
      expect(within(rows[1]).getByText('Alice Springs')).toBeInTheDocument()
      expect(within(rows[1]).getByText('alice@acme.com')).toBeInTheDocument()
      expect(within(rows[1]).getByText('Senior Platform Engineer')).toBeInTheDocument()
      expect(within(rows[1]).getByText('New')).toBeInTheDocument()

      // Beta Biosystems is rows[2]
      expect(within(rows[2]).getByText('Beta Biosystems')).toBeInTheDocument()
      expect(within(rows[2]).getByText('Bob Vance')).toBeInTheDocument()
      expect(within(rows[2]).getByText('Contacted')).toBeInTheDocument()

      // Cyberdyne AI is rows[3]
      expect(within(rows[3]).getByText('Cyberdyne AI')).toBeInTheDocument()
      expect(within(rows[3]).getByText('Converted')).toBeInTheDocument()
    })

    it('filters inquiries when clicking status buttons', async () => {
      const user = userEvent.setup({ delay: null })
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
      renderWithClient(<AdminInquiriesPage />)

      await screen.findByText('Acme Robotics')
      expect(adminApi.fetchAdminInquiries).toHaveBeenCalledWith(undefined)

      // Click "Contacted" filter
      const contactedFilter = screen.getByRole('button', { name: /^contacted$/i })
      await user.click(contactedFilter)
      expect(contactedFilter).toHaveAttribute('aria-pressed', 'true')

      await waitFor(() => {
        expect(adminApi.fetchAdminInquiries).toHaveBeenCalledWith({ status: 'CONTACTED' })
      })

      // Click "Converted" filter
      const convertedFilter = screen.getByRole('button', { name: /^converted$/i })
      await user.click(convertedFilter)
      expect(convertedFilter).toHaveAttribute('aria-pressed', 'true')
      expect(contactedFilter).toHaveAttribute('aria-pressed', 'false')

      await waitFor(() => {
        expect(adminApi.fetchAdminInquiries).toHaveBeenCalledWith({ status: 'CONVERTED' })
      })
    })

    it('filters inquiries client-side using the search input', async () => {
      const user = userEvent.setup({ delay: null })
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
      renderWithClient(<AdminInquiriesPage />)

      await screen.findByText('Acme Robotics')
      const searchInput = screen.getByPlaceholderText(/search company, contact, or email/i)

      // Search by company
      await user.type(searchInput, 'Beta')
      expect(screen.getByText('Beta Biosystems')).toBeInTheDocument()
      expect(screen.queryByText('Acme Robotics')).not.toBeInTheDocument()
      expect(screen.queryByText('Cyberdyne AI')).not.toBeInTheDocument()

      // Clear search
      await user.clear(searchInput)
      expect(screen.getByText('Acme Robotics')).toBeInTheDocument()

      // Search by contact email
      await user.type(searchInput, 'claire@cyberdyne')
      expect(screen.getByText('Cyberdyne AI')).toBeInTheDocument()
      expect(screen.queryByText('Acme Robotics')).not.toBeInTheDocument()

      // Search non-matching
      await user.clear(searchInput)
      await user.type(searchInput, 'NonExistentCompany')
      expect(screen.getByText(/no matching inquiries/i)).toBeInTheDocument()
    })
  })

  describe('Inspecting an inquiry in the drawer', () => {
    it('opens detail drawer and displays full inquiry information', async () => {
      const user = userEvent.setup({ delay: null })
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
      renderWithClient(<AdminInquiriesPage />)

      await screen.findByText('Acme Robotics')

      const inspectButton = screen.getByRole('button', {
        name: /inspect inquiry from acme robotics/i,
      })
      await user.click(inspectButton)

      // Drawer dialog is open
      const drawer = await screen.findByRole('dialog', {
        name: /inquiry details for acme robotics/i,
      })
      expect(drawer).toBeInTheDocument()

      // Check displayed details within drawer
      expect(within(drawer).getByText('Alice Springs')).toBeInTheDocument()
      expect(within(drawer).getByText('alice@acme.com')).toBeInTheDocument()
      expect(within(drawer).getByText('We are expanding our core platform robotics team.')).toBeInTheDocument()
      expect(within(drawer).getByText('+1-555-0101')).toBeInTheDocument()
      expect(within(drawer).getByText('Remote, US')).toBeInTheDocument()
      expect(within(drawer).getByText('https://acme.com')).toBeInTheDocument()

      // Close drawer
      const closeButton = within(drawer).getByRole('button', { name: /close panel/i })
      await user.click(closeButton)

      await waitFor(() => {
        expect(
          screen.queryByRole('dialog', { name: /inquiry details for acme robotics/i }),
        ).not.toBeInTheDocument()
      })
    })
  })

  describe('Changing inquiry status and notes', () => {
    it('allows marking NEW inquiry as CONTACTED', async () => {
      const user = userEvent.setup({ delay: null })
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
      adminApi.updateInquiry.mockResolvedValue({
        ...mockInquiries[0],
        status: 'CONTACTED',
      })

      renderWithClient(<AdminInquiriesPage />)
      await screen.findByText('Acme Robotics')

      await user.click(screen.getByRole('button', { name: /inspect inquiry from acme robotics/i }))

      const markContactedBtn = await screen.findByRole('button', { name: /mark contacted/i })
      await user.click(markContactedBtn)

      expect(adminApi.updateInquiry).toHaveBeenCalledWith('inq-1', {
        status: 'CONTACTED',
      })
    })

    it('allows marking CONTACTED inquiry as QUALIFIED', async () => {
      const user = userEvent.setup({ delay: null })
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
      adminApi.updateInquiry.mockResolvedValue({
        ...mockInquiries[1],
        status: 'QUALIFIED',
      })

      renderWithClient(<AdminInquiriesPage />)
      await screen.findByText('Beta Biosystems')

      await user.click(screen.getByRole('button', { name: /inspect inquiry from beta biosystems/i }))

      const markQualifiedBtn = await screen.findByRole('button', { name: /mark qualified/i })
      await user.click(markQualifiedBtn)

      expect(adminApi.updateInquiry).toHaveBeenCalledWith('inq-2', {
        status: 'QUALIFIED',
      })
    })

    it('allows declining an inquiry', async () => {
      const user = userEvent.setup({ delay: null })
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
      adminApi.updateInquiry.mockResolvedValue({
        ...mockInquiries[0],
        status: 'DECLINED',
      })

      renderWithClient(<AdminInquiriesPage />)
      await screen.findByText('Acme Robotics')

      await user.click(screen.getByRole('button', { name: /inspect inquiry from acme robotics/i }))

      const declineBtn = await screen.findByRole('button', { name: /^decline$/i })
      await user.click(declineBtn)

      expect(adminApi.updateInquiry).toHaveBeenCalledWith('inq-1', {
        status: 'DECLINED',
      })
    })

    it('allows editing and saving staff internal notes', async () => {
      const user = userEvent.setup({ delay: null })
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
      adminApi.updateInquiry.mockResolvedValue({
        ...mockInquiries[0],
        notes: 'Spoke with CEO; looking for strong technical lead.',
      })

      renderWithClient(<AdminInquiriesPage />)
      await screen.findByText('Acme Robotics')

      await user.click(screen.getByRole('button', { name: /inspect inquiry from acme robotics/i }))

      const notesTextarea = await screen.findByLabelText(/internal staff notes/i)
      await user.clear(notesTextarea)
      await user.type(notesTextarea, 'Spoke with CEO; looking for strong technical lead.')

      const saveNotesBtn = screen.getByRole('button', { name: /save notes/i })
      await user.click(saveNotesBtn)

      expect(adminApi.updateInquiry).toHaveBeenCalledWith('inq-1', {
        notes: 'Spoke with CEO; looking for strong technical lead.',
      })
    })
  })

  describe('Converting an inquiry to an employer via modal', () => {
    it('opens modal, displays inquiry details, and calls convert API on confirm', async () => {
      const user = userEvent.setup({ delay: null })
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)
      adminApi.convertInquiryToEmployer.mockResolvedValue(mockConvertedEmployer)

      renderWithClient(<AdminInquiriesPage />)
      await screen.findByText('Acme Robotics')

      await user.click(screen.getByRole('button', { name: /inspect inquiry from acme robotics/i }))

      // Click "Convert to Employer" in the drawer
      const openModalBtn = await screen.findByRole('button', { name: /convert to employer/i })
      await user.click(openModalBtn)

      // Modal is visible
      const modal = await screen.findByRole('dialog', { name: /convert inquiry to employer/i })
      expect(modal).toBeInTheDocument()

      // Check prefilled details inside modal
      expect(within(modal).getByText('Alice Springs')).toBeInTheDocument()
      expect(within(modal).getByText('alice@acme.com')).toBeInTheDocument()
      expect(within(modal).getByText('https://acme.com')).toBeInTheDocument()
      expect(within(modal).getByText('Remote, US')).toBeInTheDocument()

      // Click confirm convert button inside modal
      const confirmConvertBtn = within(modal).getByRole('button', { name: /convert to employer/i })
      await user.click(confirmConvertBtn)

      expect(adminApi.convertInquiryToEmployer).toHaveBeenCalledWith('inq-1')

      // Modal should close on success
      await waitFor(() => {
        expect(
          screen.queryByRole('dialog', { name: /convert inquiry to employer/i }),
        ).not.toBeInTheDocument()
      })
    })

    it('warns about potential duplicate employer and performs slug collision avoidance', async () => {
      const existingEmployers: AdminEmployer[] = [
        {
          id: 'emp-acme-existing',
          name: 'Acme Robotics',
          slug: 'acme-robotics',
          website: 'https://acme.com',
          industry: 'Robotics',
          verificationStatus: 'VERIFIED',
          verificationChecklist: {},
          contactName: 'Old Contact',
          contactEmail: 'contact@acme.com',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
        },
      ]

      renderWithClient(
        <ConvertToEmployerModal
          isOpen={true}
          inquiry={mockInquiries[0]}
          existingEmployers={existingEmployers}
          onClose={vi.fn()}
        />,
      )

      expect(await screen.findByText('Potential Duplicate Employer Detected')).toBeInTheDocument()
      expect(screen.getByText(/already registered with status/i)).toBeInTheDocument()
      expect(screen.getByText('acme-robotics-2')).toBeInTheDocument()
    })
  })

  describe('Read-only handling for viewer role', () => {
    beforeEach(() => {
      mockAuth.user = {
        id: 'viewer-1',
        name: 'Viewer Staff',
        email: 'viewer@talora.local',
        role: 'viewer',
      }
    })

    it('disables mutation actions in drawer for viewer role', async () => {
      const user = userEvent.setup({ delay: null })
      adminApi.fetchAdminInquiries.mockResolvedValue(mockInquiries)

      renderWithClient(<AdminInquiriesPage />)
      await screen.findByText('Acme Robotics')

      await user.click(screen.getByRole('button', { name: /inspect inquiry from acme robotics/i }))

      // Viewer banner is displayed
      expect(await screen.findByText(/you have viewer access only/i)).toBeInTheDocument()

      // Mutation buttons in drawer are disabled
      expect(screen.getByRole('button', { name: /mark contacted/i })).toBeDisabled()
      expect(screen.getByRole('button', { name: /^decline$/i })).toBeDisabled()
      expect(screen.getByRole('button', { name: /convert to employer/i })).toBeDisabled()
      expect(screen.getByLabelText(/internal staff notes/i)).toBeDisabled()
      expect(screen.getByRole('button', { name: /save notes/i })).toBeDisabled()
    })

    it('disables conversion button in modal for viewer role', () => {
      renderWithClient(
        <ConvertToEmployerModal
          isOpen={true}
          inquiry={mockInquiries[0]}
          onClose={vi.fn()}
        />,
      )

      expect(screen.getByText(/read-only permission/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /convert to employer/i })).toBeDisabled()
    })
  })
})
