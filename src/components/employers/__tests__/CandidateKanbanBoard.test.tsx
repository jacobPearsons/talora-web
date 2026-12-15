import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CandidateKanbanBoard } from '../CandidateKanbanBoard'
import type { EmployerCandidate } from '@/features/employers/api'

const candidates: EmployerCandidate[] = [
  {
    id: 'c1',
    applicantName: 'Amara Seeker',
    applicantEmail: 'amara@example.com',
    coverLetter: 'Interested in the role.',
    status: 'RECEIVED',
    submittedAt: '2026-11-01T10:00:00Z',
    job: { id: 'job-1', title: 'Lead Architect', slug: 'lead-architect' },
  },
  {
    id: 'c2',
    applicantName: 'Carlos Dev',
    applicantEmail: 'carlos@example.com',
    coverLetter: 'Interested in the role.',
    status: 'INTERVIEWING',
    submittedAt: '2026-11-02T10:00:00Z',
    job: { id: 'job-1', title: 'Lead Architect', slug: 'lead-architect' },
  },
]

describe('CandidateKanbanBoard', () => {
  it('renders pipeline columns with stage counts and cards', () => {
    render(
      <CandidateKanbanBoard
        candidates={candidates}
        onSelect={vi.fn()}
        onMoveStage={vi.fn()}
      />,
    )

    const received = screen.getByRole('region', { name: /received stage/i })
    const interviewing = screen.getByRole('region', { name: /interviewing stage/i })

    expect(within(received).getByRole('heading', { name: /received/i })).toBeInTheDocument()
    expect(
      within(interviewing).getByRole('heading', { name: /interviewing/i }),
    ).toBeInTheDocument()
    expect(within(received).getByText('1')).toBeInTheDocument()
    expect(within(received).getByText('Amara Seeker')).toBeInTheDocument()
    expect(within(interviewing).getByText('Carlos Dev')).toBeInTheDocument()
  })

  it('calls onSelect when a candidate card is activated', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <CandidateKanbanBoard candidates={candidates} onSelect={onSelect} onMoveStage={vi.fn()} />,
    )

    await user.click(screen.getByRole('button', { name: /amara seeker/i }))

    expect(onSelect).toHaveBeenCalledWith(candidates[0])
  })

  it('moves a candidate through the accessible stage select', async () => {
    const user = userEvent.setup()
    const onMoveStage = vi.fn()

    render(
      <CandidateKanbanBoard
        candidates={candidates}
        onSelect={vi.fn()}
        onMoveStage={onMoveStage}
      />,
    )

    await user.selectOptions(
      screen.getByLabelText('Move Amara Seeker to stage'),
      'SHORTLISTED',
    )

    expect(onMoveStage).toHaveBeenCalledWith(candidates[0], 'SHORTLISTED')
  })

  it('disables controls for the moving candidate', () => {
    render(
      <CandidateKanbanBoard
        candidates={candidates}
        onSelect={vi.fn()}
        onMoveStage={vi.fn()}
        movingId="c1"
      />,
    )

    expect(screen.getByLabelText('Move Amara Seeker to stage')).toBeDisabled()
    expect(screen.getByLabelText('Move Carlos Dev to stage')).not.toBeDisabled()
  })
})
