import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TaloraUser } from '@/lib/auth-provider'
import { LoginForm } from '../LoginForm'

const { mockPush, mockRefresh, mockSetSession, mockLogin } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockRefresh: vi.fn(),
  mockSetSession: vi.fn(),
  mockLogin: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh, replace: vi.fn() }),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => ({ setSession: mockSetSession }),
}))

vi.mock('@/features/auth/api', () => ({
  login: mockLogin,
}))

const seeker: TaloraUser = {
  id: 'u1',
  name: 'Amara',
  email: 'amara@example.com',
  role: 'seeker',
}

const authResult = {
  user: {
    id: 'u1',
    name: 'Amara',
    email: 'amara@example.com',
    role: 'SEEKER' as const,
  },
  accessToken: 'access-token',
}

async function fillAndSubmit(next: string | null = null) {
  const user = userEvent.setup()
  render(<LoginForm next={next} />)
  await user.type(screen.getByLabelText(/email/i), 'amara@example.com')
  await user.type(screen.getByLabelText(/password/i), 'correct-password')
  await user.click(screen.getByRole('button', { name: /^sign in$/i }))
  return user
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('LoginForm', () => {
  it('shows inline validation errors and does not call the API', async () => {
    const user = userEvent.setup()
    render(<LoginForm next={null} />)

    await user.click(screen.getByRole('button', { name: /^sign in$/i }))

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Enter your password')).toBeInTheDocument()
    expect(mockLogin).not.toHaveBeenCalled()
  })

  it('disables submit while pending, surfaces the server error, and preserves values', async () => {
    let rejectLogin: (error: unknown) => void = () => {}
    mockLogin.mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectLogin = reject
      }),
    )

    await fillAndSubmit('/saved-jobs')

    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()

    rejectLogin(new Error('Invalid email or password'))

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toHaveValue('amara@example.com')
    expect(screen.getByLabelText(/password/i)).toHaveValue('correct-password')
    expect(screen.getByRole('button', { name: /^sign in$/i })).not.toBeDisabled()
    expect(mockPush).not.toHaveBeenCalled()
  })

  it('sets the session and preserves a safe next path', async () => {
    mockLogin.mockResolvedValue(authResult)
    mockSetSession.mockReturnValue(seeker)

    await fillAndSubmit('/applications?tab=active')

    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith('/applications?tab=active'),
    )
    expect(mockSetSession).toHaveBeenCalledWith(authResult.user, 'access-token')
    expect(mockRefresh).toHaveBeenCalled()
  })

  it('ignores an absolute next path and falls back to the role route', async () => {
    mockLogin.mockResolvedValue(authResult)
    mockSetSession.mockReturnValue(seeker)

    await fillAndSubmit('https://evil.example/phish')

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/dashboard'))
  })

  it.each([
    ['seeker', '/dashboard'],
    ['viewer', '/dashboard'],
    ['admin', '/admin'],
    ['editor', '/admin'],
  ] as const)('routes a %s to %s when no next path is supplied', async (role, expected) => {
    mockLogin.mockResolvedValue(authResult)
    mockSetSession.mockReturnValue({ ...seeker, role })

    await fillAndSubmit(null)

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith(expected))
  })

  it('shows a friendly error when the session cannot be established', async () => {
    mockLogin.mockResolvedValue(authResult)
    mockSetSession.mockReturnValue(null)

    await fillAndSubmit('/dashboard')

    expect(
      await screen.findByText(/we could not start your session/i),
    ).toBeInTheDocument()
    expect(mockPush).not.toHaveBeenCalled()
  })
})
