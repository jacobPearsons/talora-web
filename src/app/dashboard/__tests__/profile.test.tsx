import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ProfilePage from '../profile/page'
import type { UserProfile } from '@/lib/api/types'

const userProfile: UserProfile = {
  id: 'user-1',
  name: 'Maya Lin',
  email: 'maya@example.com',
  role: 'SEEKER',
  headline: 'Staff Product Designer',
  location: 'San Francisco, CA',
  skills: ['Figma', 'Design Systems', 'React'],
  salaryMin: 150000,
  salaryMax: 190000,
  currency: 'USD',
  remoteOnly: true,
  employmentType: 'Full-time',
  resumePath: '/uploads/resumes/maya-resume.pdf',
  resumeFileName: 'maya-resume.pdf',
  avatarUrl: null,
}

const authState = vi.hoisted(() => ({
  user: {
    id: 'user-1',
    name: 'Maya Lin',
    email: 'maya@example.com',
    role: 'seeker' as const,
    headline: 'Staff Product Designer',
    location: 'San Francisco, CA',
    skills: ['Figma', 'Design Systems', 'React'],
    salaryMin: 150000,
    salaryMax: 190000,
    currency: 'USD',
    remoteOnly: true,
    employmentType: 'Full-time',
    resumePath: '/uploads/resumes/maya-resume.pdf',
    resumeFileName: 'maya-resume.pdf',
    avatarUrl: null,
  },
  setSession: vi.fn(),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

vi.mock('@/lib/toast-provider', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}))

vi.mock('@/components/portfolio/PortfolioSection', () => ({
  PortfolioSection: () => null,
}))

const authApi = vi.hoisted(() => ({
  updateProfile: vi.fn(),
  uploadAvatar: vi.fn(),
}))

vi.mock('@/features/auth/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/auth/api')>()
  return { ...actual, ...authApi }
})

const appsApi = vi.hoisted(() => ({
  uploadResume: vi.fn(),
}))

vi.mock('@/features/applications/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/applications/api')>()
  return { ...actual, ...appsApi }
})

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authApi.updateProfile.mockReset()
    authApi.uploadAvatar.mockReset()
    appsApi.uploadResume.mockReset()
  })

  it('prefills seeker profile details from session', () => {
    render(<ProfilePage />)

    expect(screen.getByLabelText(/full name/i)).toHaveValue('Maya Lin')
    expect(screen.getByLabelText(/professional headline/i)).toHaveValue('Staff Product Designer')
    expect(screen.getByLabelText(/location/i)).toHaveValue('San Francisco, CA')
    expect(screen.getByLabelText(/skills/i)).toHaveValue('Figma, Design Systems, React')
    expect(screen.getByLabelText(/min salary expectation/i)).toHaveValue(150000)
    expect(screen.getByLabelText(/max salary expectation/i)).toHaveValue(190000)
    expect(screen.getByLabelText(/i prefer remote roles only/i)).toBeChecked()
    expect(screen.getByText('maya-resume.pdf')).toBeInTheDocument()
  })

  it('validates name and salary range consistency', async () => {
    const user = userEvent.setup()
    render(<ProfilePage />)

    await user.clear(screen.getByLabelText(/full name/i))
    await user.clear(screen.getByLabelText(/min salary expectation/i))
    await user.type(screen.getByLabelText(/min salary expectation/i), '200000')
    await user.clear(screen.getByLabelText(/max salary expectation/i))
    await user.type(screen.getByLabelText(/max salary expectation/i), '150000')

    await user.click(screen.getByRole('button', { name: /save profile/i }))

    expect(screen.getByText('Name is required')).toBeInTheDocument()
    expect(
      screen.getByText(/maximum salary must be greater than or equal to minimum salary/i),
    ).toBeInTheDocument()
    expect(authApi.updateProfile).not.toHaveBeenCalled()
  })

  it('saves updated profile and notifies user upon success', async () => {
    const user = userEvent.setup()
    authApi.updateProfile.mockResolvedValue(userProfile)
    render(<ProfilePage />)

    await user.clear(screen.getByLabelText(/location/i))
    await user.type(screen.getByLabelText(/location/i), 'New York, NY')

    await user.click(screen.getByRole('button', { name: /save profile/i }))

    await waitFor(() =>
      expect(authApi.updateProfile).toHaveBeenCalledWith(
        expect.objectContaining({
          location: 'New York, NY',
        }),
      ),
    )

    expect(await screen.findByText('Your profile has been saved.')).toBeInTheDocument()
  })

  it('renders profile completeness card with action items', () => {
    render(<ProfilePage />)

    expect(screen.getByText('Profile strength: 75%')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /write a brief professional summary/i }),
    ).toBeInTheDocument()
  })
})
