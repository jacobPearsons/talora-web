import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForgotPasswordForm } from '../ForgotPasswordForm'
import { ResetPasswordForm } from '../ResetPasswordForm'

const { mockForgotPassword, mockResetPassword } = vi.hoisted(() => ({
  mockForgotPassword: vi.fn(),
  mockResetPassword: vi.fn(),
}))

vi.mock('@/features/auth/api', () => ({
  forgotPassword: mockForgotPassword,
  resetPassword: mockResetPassword,
}))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('ForgotPasswordForm', () => {
  it('validates the email before calling the API', async () => {
    const user = userEvent.setup()
    render(<ForgotPasswordForm />)

    await user.click(screen.getByRole('button', { name: /send reset link/i }))

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
    expect(mockForgotPassword).not.toHaveBeenCalled()
  })

  it('shows generic success guidance without echoing account details', async () => {
    mockForgotPassword.mockResolvedValue({
      message: 'If that email is registered, a reset link has been sent',
    })

    const user = userEvent.setup()
    render(<ForgotPasswordForm />)

    await user.type(screen.getByLabelText(/email/i), 'amara@example.com')
    await user.click(screen.getByRole('button', { name: /send reset link/i }))

    expect(await screen.findByRole('heading', { name: 'Check your inbox' })).toBeInTheDocument()
    expect(mockForgotPassword).toHaveBeenCalledWith('amara@example.com')
    expect(screen.getByText(/check your inbox and spam folder/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back to sign in/i })).toHaveAttribute(
      'href',
      '/login',
    )
  })

  it('shows a retryable server error when the request fails', async () => {
    mockForgotPassword.mockRejectedValue(new Error('We could not reach the server. Please try again.'))

    const user = userEvent.setup()
    render(<ForgotPasswordForm />)

    await user.type(screen.getByLabelText(/email/i), 'amara@example.com')
    await user.click(screen.getByRole('button', { name: /send reset link/i }))

    expect(
      await screen.findByText('We could not reach the server. Please try again.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toHaveValue('amara@example.com')
  })
})

describe('ResetPasswordForm', () => {
  it('explains an incomplete link and offers a new reset request when the token is missing', () => {
    render(<ResetPasswordForm token={null} />)

    expect(
      screen.getByRole('heading', { name: 'Reset link is incomplete' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /request another reset email/i })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
    expect(mockResetPassword).not.toHaveBeenCalled()
  })

  it('validates password length and confirmation before calling the API', async () => {
    const user = userEvent.setup()
    render(<ResetPasswordForm token="token-abc" />)

    await user.type(screen.getByLabelText(/^new password$/i), 'short')
    await user.type(screen.getByLabelText(/confirm new password/i), 'different')
    await user.click(screen.getByRole('button', { name: /update password/i }))

    expect(
      await screen.findByText('Password must be at least 8 characters'),
    ).toBeInTheDocument()
    expect(mockResetPassword).not.toHaveBeenCalled()
  })

  it('rejects a mismatched confirmation', async () => {
    const user = userEvent.setup()
    render(<ResetPasswordForm token="token-abc" />)

    await user.type(screen.getByLabelText(/^new password$/i), 'password-one')
    await user.type(screen.getByLabelText(/confirm new password/i), 'password-two')
    await user.click(screen.getByRole('button', { name: /update password/i }))

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
    expect(mockResetPassword).not.toHaveBeenCalled()
  })

  it('submits the token and password, then shows a success state without echoing the token', async () => {
    mockResetPassword.mockResolvedValue({ message: 'Password reset successfully' })

    const user = userEvent.setup()
    render(<ResetPasswordForm token="token-abc" />)

    await user.type(screen.getByLabelText(/^new password$/i), 'new-password')
    await user.type(screen.getByLabelText(/confirm new password/i), 'new-password')
    await user.click(screen.getByRole('button', { name: /update password/i }))

    await waitFor(() =>
      expect(mockResetPassword).toHaveBeenCalledWith('token-abc', 'new-password'),
    )
    expect(
      await screen.findByRole('heading', { name: 'Password updated' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /continue to sign in/i })).toHaveAttribute(
      'href',
      '/login',
    )
    expect(screen.queryByText('token-abc')).not.toBeInTheDocument()
  })

  it('shows a server error and keeps the form available', async () => {
    mockResetPassword.mockRejectedValue(new Error('This reset link has expired'))

    const user = userEvent.setup()
    render(<ResetPasswordForm token="token-abc" />)

    await user.type(screen.getByLabelText(/^new password$/i), 'new-password')
    await user.type(screen.getByLabelText(/confirm new password/i), 'new-password')
    await user.click(screen.getByRole('button', { name: /update password/i }))

    expect(await screen.findByText('This reset link has expired')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /update password/i })).not.toBeDisabled()
  })
})
