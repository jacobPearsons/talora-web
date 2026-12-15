import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ProfileCompletenessCard, calculateCompleteness } from '../ProfileCompletenessCard'
import type { AuthUser } from '@/lib/auth-provider'

const mockUser: AuthUser = {
  id: 'usr_1',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  role: 'seeker',
  headline: 'Senior Algorithmic Engineer',
  location: 'London, UK',
  bio: 'Pioneer of computing and software design.',
  skills: ['TypeScript', 'Distributed Systems', 'Rust'],
  salaryMin: 150000,
  salaryMax: 180000,
  currency: 'GBP',
  remoteOnly: true,
  employmentType: 'Full-time',
  resumeFileName: 'ada-lovelace-cv.pdf',
  avatarUrl: 'https://example.com/avatar.jpg',
}

describe('ProfileCompletenessCard', () => {
  it('calculates 100% for a fully populated user profile', () => {
    const { score, missingSteps } = calculateCompleteness(mockUser)
    expect(score).toBe(100)
    expect(missingSteps).toHaveLength(0)
  })

  it('calculates partial score when fields are missing', () => {
    const partialUser: AuthUser = {
      ...mockUser,
      headline: undefined,
      resumeFileName: undefined,
      avatarUrl: undefined,
    }
    const { score, missingSteps } = calculateCompleteness(partialUser)
    expect(score).toBe(55) // 100 - 15 (headline) - 20 (resume) - 10 (avatar) = 55%
    expect(missingSteps.map((s) => s.id)).toEqual(['headline', 'resume', 'avatar'])
  })

  it('renders completeness bar and triggers jump-to callback', () => {
    const onSectionClick = vi.fn()
    const partialUser: AuthUser = {
      ...mockUser,
      resumeFileName: undefined,
    }

    render(<ProfileCompletenessCard user={partialUser} onSectionClick={onSectionClick} />)

    expect(screen.getByText('Profile strength: 80%')).toBeInTheDocument()
    const uploadResumeBtn = screen.getByRole('button', { name: /upload your resume/i })
    fireEvent.click(uploadResumeBtn)
    expect(onSectionClick).toHaveBeenCalledWith('resume-section')
  })
})
