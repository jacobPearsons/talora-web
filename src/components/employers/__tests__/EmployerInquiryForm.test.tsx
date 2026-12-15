import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api/client'
import { EmployerInquiryForm } from '../EmployerInquiryForm'

const api = vi.hoisted(() => ({
  submitEmployerInquiry: vi.fn(),
}))

vi.mock('@/features/employers/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/employers/api')>()
  return { ...actual, ...api }
})

const validHiringNeed = 'We are seeking two staff engineers to lead our distributed data platform team.'

describe('EmployerInquiryForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.submitEmployerInquiry.mockReset()
  })

  it('validates mandatory fields and enforces hiringNeed minimum length', async () => {
    const user = userEvent.setup({ delay: null })
    render(<EmployerInquiryForm />)

    await user.type(screen.getByLabelText(/describe your hiring need/i), 'Too short')
    await user.click(screen.getByRole('button', { name: /submit employer inquiry/i }))

    expect(screen.getByText('Enter your company name')).toBeInTheDocument()
    expect(screen.getByText('Enter your name')).toBeInTheDocument()
    expect(screen.getByText('Enter your work email')).toBeInTheDocument()
    expect(
      screen.getByText(/describe your hiring need in at least 20 characters/i),
    ).toBeInTheDocument()
    expect(api.submitEmployerInquiry).not.toHaveBeenCalled()
  })

  it('submits a valid inquiry and shows confirmation guidance', async () => {
    const user = userEvent.setup({ delay: null })
    api.submitEmployerInquiry.mockResolvedValue({ id: 'inquiry-123' })
    render(<EmployerInquiryForm />)

    await user.type(screen.getByLabelText(/company name/i), 'Northwind Labs')
    await user.type(screen.getByLabelText(/company website/i), 'https://northwindlabs.com')
    await user.type(screen.getByLabelText(/your name/i), 'Marcus Vance')
    await user.type(screen.getByLabelText(/work email/i), 'marcus@northwindlabs.com')
    await user.type(screen.getByLabelText(/phone/i), '+1 555-0192')
    await user.type(screen.getByLabelText(/role title/i), 'Staff Systems Engineer')
    await user.type(screen.getByLabelText(/headcount/i), '2')
    await user.type(screen.getByLabelText(/location/i), 'Remote (US)')
    await user.type(screen.getByLabelText(/describe your hiring need/i), validHiringNeed)

    await user.click(screen.getByRole('button', { name: /submit employer inquiry/i }))

    await waitFor(() =>
      expect(api.submitEmployerInquiry).toHaveBeenCalledWith({
        companyName: 'Northwind Labs',
        website: 'https://northwindlabs.com',
        contactName: 'Marcus Vance',
        contactEmail: 'marcus@northwindlabs.com',
        contactPhone: '+1 555-0192',
        roleTitle: 'Staff Systems Engineer',
        headcount: 2,
        location: 'Remote (US)',
        hiringNeed: validHiringNeed,
      }),
    )

    expect(await screen.findByText('Inquiry submitted')).toBeInTheDocument()
    expect(
      screen.getByText(/our curation team will review your hiring need/i),
    ).toBeInTheDocument()
  })

  it('handles server rejection and allows the employer to adjust input', async () => {
    const user = userEvent.setup({ delay: null })
    api.submitEmployerInquiry.mockRejectedValue(
      new ApiError('Inquiries are currently throttled. Please try again soon.', 429),
    )
    render(<EmployerInquiryForm />)

    await user.type(screen.getByLabelText(/company name/i), 'Northwind Labs')
    await user.type(screen.getByLabelText(/your name/i), 'Marcus Vance')
    await user.type(screen.getByLabelText(/work email/i), 'marcus@northwindlabs.com')
    await user.type(screen.getByLabelText(/describe your hiring need/i), validHiringNeed)

    await user.click(screen.getByRole('button', { name: /submit employer inquiry/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/inquiries are currently throttled/i)
    expect(screen.getByLabelText(/company name/i)).toHaveValue('Northwind Labs')
  })

  it('displays character count feedback for the hiring need textarea', () => {
    render(<EmployerInquiryForm />)
    expect(screen.getByText(/characters \(20 minimum\)/i)).toBeInTheDocument()
  })
})
