import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api/client'
import { ContactForm } from '../ContactForm'

const api = vi.hoisted(() => ({
  submitContact: vi.fn(),
}))

vi.mock('@/features/contact/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/contact/api')>()
  return { ...actual, ...api }
})

describe('ContactForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.submitContact.mockReset()
  })

  it('validates required fields before calling the API', async () => {
    const user = userEvent.setup()
    render(<ContactForm />)

    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(screen.getByText('Enter your name')).toBeInTheDocument()
    expect(screen.getByText('Enter your email address')).toBeInTheDocument()
    expect(screen.getByText('Enter a subject')).toBeInTheDocument()
    expect(screen.getByText('Enter your message')).toBeInTheDocument()
    expect(api.submitContact).not.toHaveBeenCalled()
  })

  it('validates email format', async () => {
    const user = userEvent.setup()
    render(<ContactForm />)

    await user.type(screen.getByLabelText(/your name/i), 'Elena Rostova')
    await user.type(screen.getByLabelText(/email address/i), 'not-an-email')
    await user.type(screen.getByLabelText(/subject/i), 'General Inquiry')
    await user.type(screen.getByLabelText(/message/i), 'Hello team!')

    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(api.submitContact).not.toHaveBeenCalled()
  })

  it('successfully submits and shows a confirmation panel', async () => {
    const user = userEvent.setup()
    api.submitContact.mockResolvedValue(undefined)
    render(<ContactForm />)

    await user.type(screen.getByLabelText(/your name/i), 'Elena Rostova')
    await user.type(screen.getByLabelText(/email address/i), 'elena@example.com')
    await user.type(screen.getByLabelText(/subject/i), 'Feedback on curation')
    await user.type(
      screen.getByLabelText(/message/i),
      'I appreciate the focus on transparent compensation and verified employers.',
    )

    await user.click(screen.getByRole('button', { name: /send message/i }))

    await waitFor(() =>
      expect(api.submitContact).toHaveBeenCalledWith({
        name: 'Elena Rostova',
        email: 'elena@example.com',
        subject: 'Feedback on curation',
        message: 'I appreciate the focus on transparent compensation and verified employers.',
      }),
    )

    expect(await screen.findByText('Message received')).toBeInTheDocument()
    expect(
      screen.getByText(/a member of our team will review your note/i),
    ).toBeInTheDocument()
  })

  it('surfaces server errors gracefully and retains entered values', async () => {
    const user = userEvent.setup()
    api.submitContact.mockRejectedValue(new ApiError('Rate limit exceeded', 429))
    render(<ContactForm />)

    await user.type(screen.getByLabelText(/your name/i), 'Elena Rostova')
    await user.type(screen.getByLabelText(/email address/i), 'elena@example.com')
    await user.type(screen.getByLabelText(/subject/i), 'Feedback')
    await user.type(screen.getByLabelText(/message/i), 'A short note.')

    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Rate limit exceeded')
    expect(screen.getByLabelText(/your name/i)).toHaveValue('Elena Rostova')
    expect(screen.getByLabelText(/email address/i)).toHaveValue('elena@example.com')
  })
})
