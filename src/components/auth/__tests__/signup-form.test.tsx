import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TaloraUser } from '@/lib/auth-provider'
import { SignupForm } from '../SignupForm'

const { mockPush, mockRefresh, mockSetSession, mockRegister } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockRefresh: vi.fn(),
  mockSetSession: vi.fn(),
  mockRegister: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh, replace: vi.fn() }),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => ({ setSession: mockSetSession }),
}))

vi.mock('@/features/auth/api', () => ({
  register: mockRegister,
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

beforeEach(() => {
  vi.clearAllMocks()
})

describe('SignupForm', () => {
  it('makes clear that accounts are for seekers', () => {
    render(<SignupForm next={null} />)

    expect(
      screen.getByRole('heading', { name: 'Create a seeker account' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/talora accounts are for job seekers/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /talk to us about employer access/i })).toHaveAttribute(
      'href',
      '/employers/contact',
    )
  })

  it('validates name, email, and the API password minimum', async () => {
    const user = userEvent.setup()
    render(<SignupForm next={null} />)

    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByText('Enter your name')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(
      screen.getByText('Password must be at least 8 characters'),
    ).toBeInTheDocument()
    expect(mockRegister).not.toHaveBeenCalled()
  })

  it('registers, sets the session, and routes to the role dashboard', async () => {
    mockRegister.mockResolvedValue(authResult)
    mockSetSession.mockReturnValue(seeker)

    const user = userEvent.setup()
    render(<SignupForm next={null} />)

    await user.type(screen.getByLabelText(/full name/i), 'Amara')
    await user.type(screen.getByLabelText(/email/i), 'amara@example.com')
    await user.type(screen.getByLabelText(/password/i), 'correct-password')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/dashboard'))
    expect(mockRegister).toHaveBeenCalledWith({
      name: 'Amara',
      email: 'amara@example.com',
      password: 'correct-password',
    })
    expect(mockSetSession).toHaveBeenCalledWith(authResult.user, 'access-token')
    expect(mockRefresh).toHaveBeenCalled()
  })

  it('shows a server error and preserves entered values', async () => {
    mockRegister.mockRejectedValue(new Error('An account with that email already exists'))

    const user = userEvent.setup()
    render(<SignupForm next={null} />)

    await user.type(screen.getByLabelText(/full name/i), 'Amara')
    await user.type(screen.getByLabelText(/email/i), 'amara@example.com')
    await user.type(screen.getByLabelText(/password/i), 'correct-password')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(
      await screen.findByText('An account with that email already exists'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toHaveValue('Amara')
    expect(screen.getByLabelText(/email/i)).toHaveValue('amara@example.com')
    expect(mockPush).not.toHaveBeenCalled()
  })
})
