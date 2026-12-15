import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CandidateDetailDrawer } from '../CandidateDetailDrawer'
import type { EmployerCandidate } from '@/features/employers/api'

const candidate: EmployerCandidate = {
  id: 'cand-1',
  applicantName: 'Grace Hopper',
  applicantEmail: 'grace@example.com',
  applicantPhone: '+1-555-0199',
  coverLetter: 'I would love to work on compilers with your team.',
  portfolioUrl: 'https://grace.example.com',
  resumePath: '/uploads/resumes/grace.pdf',
  resumeFileName: 'Grace_Hopper_Resume.pdf',
  status: 'SHORTLISTED',
  submittedAt: '2026-11-01T10:00:00Z',
  job: {
    id: 'job-1',
    title: 'Principal Compiler Engineer',
    slug: 'principal-compiler-engineer',
  },
}

describe('CandidateDetailDrawer', () => {
  it('exposes an accessible modal and focuses inside it', () => {
    render(<CandidateDetailDrawer candidate={candidate} onClose={vi.fn()} />)

    const dialog = screen.getByRole('dialog', { name: /grace hopper/i })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription(/principal compiler engineer/i)
    expect(dialog.contains(document.activeElement)).toBe(true)
    expect(screen.getByRole('button', { name: /close panel/i })).toBeInTheDocument()
  })

  it('closes on Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<CandidateDetailDrawer candidate={candidate} onClose={onClose} />)

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('restores focus when the drawer closes', () => {
    const trigger = document.createElement('button')
    trigger.textContent = 'Inspect candidate'
    document.body.appendChild(trigger)
    trigger.focus()

    const { rerender } = render(
      <CandidateDetailDrawer candidate={candidate} onClose={vi.fn()} />,
    )

    rerender(<CandidateDetailDrawer candidate={null} onClose={vi.fn()} />)

    expect(document.activeElement).toBe(trigger)
    document.body.removeChild(trigger)
  })
})
