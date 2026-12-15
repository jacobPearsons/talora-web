import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ConvertToEmployerModal } from '../ConvertToEmployerModal'
import { InquiryDetailDrawer } from '../InquiryDetailDrawer'
import type { EmployerInquiry } from '@/features/admin/types'

const adminApi = vi.hoisted(() => ({
  updateInquiry: vi.fn(),
  convertInquiryToEmployer: vi.fn(),
  fetchAdminEmployers: vi.fn().mockResolvedValue([]),
}))

const toast = vi.hoisted(() => ({ showToast: vi.fn() }))

vi.mock('@/features/admin/api', () => adminApi)

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => ({
    user: { id: 'admin-1', name: 'Admin', email: 'admin@talora.local', role: 'admin' },
    loading: false,
  }),
}))

vi.mock('@/lib/toast-provider', () => ({
  useToast: () => toast,
}))

const inquiry: EmployerInquiry = {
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
}

describe('admin dialog accessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('InquiryDetailDrawer', () => {
    it('exposes an accessible modal with a description', () => {
      render(<InquiryDetailDrawer inquiry={inquiry} onClose={vi.fn()} />)

      const dialog = screen.getByRole('dialog', {
        name: /inquiry details for acme robotics/i,
      })
      expect(dialog).toHaveAttribute('aria-modal', 'true')
      expect(dialog).toHaveAccessibleDescription(/inquiry details and triage controls/i)
      expect(dialog.contains(document.activeElement)).toBe(true)
    })

    it('closes on Escape', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()
      render(<InquiryDetailDrawer inquiry={inquiry} onClose={onClose} />)

      await user.keyboard('{Escape}')

      expect(onClose).toHaveBeenCalledOnce()
    })

    it('maps a notes save failure to the notes textarea', async () => {
      const user = userEvent.setup()
      adminApi.updateInquiry.mockRejectedValue(new Error('Notes could not be saved'))

      render(<InquiryDetailDrawer inquiry={inquiry} onClose={vi.fn()} />)

      const dialog = screen.getByRole('dialog', {
        name: /inquiry details for acme robotics/i,
      })
      const notes = within(dialog).getByLabelText(/internal staff notes/i)
      await user.clear(notes)
      await user.type(notes, 'Updated vetting notes')
      await user.click(within(dialog).getByRole('button', { name: /save notes/i }))

      const error = await within(dialog).findByText(/notes could not be saved/i)

      expect(notes).toHaveAttribute('aria-invalid', 'true')
      expect(notes).toHaveAttribute('aria-describedby', error.id)
    })
  })

  describe('ConvertToEmployerModal', () => {
    it('exposes an accessible modal and focuses inside it', () => {
      render(
        <ConvertToEmployerModal isOpen inquiry={inquiry} onClose={vi.fn()} />,
      )

      const dialog = screen.getByRole('dialog', {
        name: /convert inquiry to employer/i,
      })
      expect(dialog).toHaveAttribute('aria-modal', 'true')
      expect(dialog).toHaveAccessibleDescription(/confirm conversion/i)
      expect(dialog.contains(document.activeElement)).toBe(true)
    })

    it('closes on Escape', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()
      render(
        <ConvertToEmployerModal isOpen inquiry={inquiry} onClose={onClose} />,
      )

      await user.keyboard('{Escape}')

      expect(onClose).toHaveBeenCalledOnce()
    })
  })
})
