import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api/client'
import type { Application } from '@/lib/api/types'
import { ApplyForm } from '../ApplyForm'

const authState = vi.hoisted(() => ({
  user: null as {
    id: string
    name: string
    email: string
    role: 'seeker' | 'admin' | 'editor' | 'viewer'
  } | null,
  loading: false,
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

const api = vi.hoisted(() => ({
  submitApplication: vi.fn(),
  uploadResume: vi.fn(),
}))

vi.mock('@/features/applications/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/applications/api')>()
  return { ...actual, ...api }
})

const application = { id: 'application-1' } as Application
const coverLetter = 'I would love to join the team and help shape the next chapter.'

function renderForm() {
  return render(
    <ApplyForm slug="senior-product-designer" jobTitle="Senior Product Designer" />,
  )
}

async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/full name/i), 'Amara Okafor')
  await user.type(screen.getByLabelText(/email address/i), 'amara@example.com')
  await user.type(screen.getByLabelText(/cover letter/i), coverLetter)
  await user.click(screen.getByRole('checkbox', { name: /privacy policy/i }))
}

describe('ApplyForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.sessionStorage.clear()
    authState.user = null
    authState.loading = false
    api.submitApplication.mockReset()
    api.uploadResume.mockReset()
  })

  it('requires accepting the privacy policy and terms of service before submitting', async () => {
    const user = userEvent.setup()
    renderForm()

    expect(screen.getByRole('link', { name: /privacy policy/i })).toHaveAttribute(
      'href',
      '/privacy',
    )
    expect(screen.getByRole('link', { name: /terms of service/i })).toHaveAttribute(
      'href',
      '/terms',
    )
    expect(screen.getByRole('button', { name: /save draft/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send application/i })).toBeInTheDocument()

    await user.type(screen.getByLabelText(/full name/i), 'Amara Okafor')
    await user.type(screen.getByLabelText(/email address/i), 'amara@example.com')
    await user.type(screen.getByLabelText(/cover letter/i), coverLetter)

    await user.click(screen.getByRole('button', { name: /send application/i }))

    expect(
      screen.getByText(/please accept the privacy policy and terms of service/i),
    ).toBeInTheDocument()
    expect(api.submitApplication).not.toHaveBeenCalled()
  })

  it('saves and restores a local draft via the Save draft button', async () => {
    const user = userEvent.setup()
    const firstRender = renderForm()

    await user.type(screen.getByLabelText(/full name/i), 'Amara Okafor')
    await user.type(screen.getByLabelText(/cover letter/i), coverLetter)
    await user.click(screen.getByRole('button', { name: /save draft/i }))

    expect(screen.getByRole('status')).toHaveTextContent(/draft saved locally/i)
    firstRender.unmount()

    renderForm()
    await user.click(screen.getByRole('button', { name: /restore draft/i }))
    expect(screen.getByLabelText(/full name/i)).toHaveValue('Amara Okafor')
    expect(screen.getByLabelText(/cover letter/i)).toHaveValue(coverLetter)
  })

  it('shows inline validation errors and does not submit invalid input', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.type(screen.getByLabelText(/full name/i), 'Amara Okafor')
    await user.type(screen.getByLabelText(/email address/i), 'not-an-email')
    await user.type(screen.getByLabelText(/cover letter/i), 'Too short')

    await user.click(screen.getByRole('button', { name: /send application/i }))

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText(/at least 20 characters/i)).toBeInTheDocument()
    expect(api.submitApplication).not.toHaveBeenCalled()
  })

  it('lets a guest apply without a resume and shows a success panel', async () => {
    const user = userEvent.setup()
    api.submitApplication.mockResolvedValue(application)
    renderForm()

    expect(screen.queryByLabelText(/resume/i)).not.toBeInTheDocument()

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: /send application/i }))

    await waitFor(() =>
      expect(api.submitApplication).toHaveBeenCalledWith(
        'senior-product-designer',
        expect.objectContaining({
          applicantName: 'Amara Okafor',
          applicantEmail: 'amara@example.com',
          coverLetter,
        }),
      ),
    )

    expect(await screen.findByText(/application sent/i)).toBeInTheDocument()
    expect(
      screen.getByText(/your application for senior product designer/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /send application/i }),
    ).not.toBeInTheDocument()
  })

  it('handles a duplicate application as a friendly server error and keeps values', async () => {
    const user = userEvent.setup()
    api.submitApplication.mockRejectedValue(
      new ApiError('You have already applied to this role', 409),
    )
    renderForm()

    await fillRequiredFields(user)
    await user.click(screen.getByRole('button', { name: /send application/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/already applied/i)
    expect(screen.getByLabelText(/full name/i)).toHaveValue('Amara Okafor')
    expect(screen.getByLabelText(/cover letter/i)).toHaveValue(coverLetter)
  })

  it('prefills a signed-in seeker and uploads an attached resume before applying', async () => {
    const user = userEvent.setup()
    authState.user = {
      id: 'user-1',
      name: 'Amara Okafor',
      email: 'amara@example.com',
      role: 'seeker',
    }
    api.uploadResume.mockResolvedValue({
      resumePath: '/uploads/resumes/resume.pdf',
      resumeFileName: 'resume.pdf',
    })
    api.submitApplication.mockResolvedValue(application)
    renderForm()

    expect(screen.getByLabelText(/full name/i)).toHaveValue('Amara Okafor')
    expect(screen.getByLabelText(/email address/i)).toHaveValue('amara@example.com')
    expect(screen.getByLabelText(/resume/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText(/cover letter/i), coverLetter)
    await user.click(screen.getByRole('checkbox', { name: /privacy policy/i }))
    const file = new File(['resume'], 'resume.pdf', { type: 'application/pdf' })
    await user.upload(screen.getByLabelText(/resume/i), file)

    await user.click(screen.getByRole('button', { name: /send application/i }))

    await waitFor(() => expect(api.uploadResume).toHaveBeenCalledWith(file))
    await waitFor(() =>
      expect(api.submitApplication).toHaveBeenCalledWith(
        'senior-product-designer',
        expect.objectContaining({
          resumePath: '/uploads/resumes/resume.pdf',
          resumeFileName: 'resume.pdf',
        }),
      ),
    )
  })
})
