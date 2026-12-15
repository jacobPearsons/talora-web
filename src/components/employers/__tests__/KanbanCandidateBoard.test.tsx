import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { KanbanCandidateBoard } from '../KanbanCandidateBoard'
import type { EmployerCandidate } from '@/features/employers/api'

const mockCandidates: EmployerCandidate[] = [
  {
    id: 'app_1',
    applicantName: 'Grace Hopper',
    applicantEmail: 'grace@example.com',
    coverLetter: 'A note about systems engineering.',
    status: 'SUBMITTED',
    submittedAt: '2026-02-01T10:00:00Z',
    seeker: {
      id: 'usr_1',
      name: 'Grace Hopper',
      email: 'grace@example.com',
      headline: 'Compiler Architect',
      location: 'New York, NY',
    },
    job: {
      id: 'job_1',
      title: 'Systems Engineer',
      slug: 'systems-engineer',
    },
  },
  {
    id: 'app_2',
    applicantName: 'Claude Shannon',
    applicantEmail: 'claude@example.com',
    coverLetter: 'A note about communications theory.',
    status: 'INTERVIEWING',
    submittedAt: '2026-02-02T10:00:00Z',
    seeker: {
      id: 'usr_2',
      name: 'Claude Shannon',
      email: 'claude@example.com',
      headline: 'Information Theorist',
      location: 'Boston, MA',
    },
    job: {
      id: 'job_1',
      title: 'Systems Engineer',
      slug: 'systems-engineer',
    },
  },
]

describe('KanbanCandidateBoard', () => {
  it('distributes candidates across corresponding status columns', () => {
    const onSelect = vi.fn()
    const onAdvance = vi.fn()

    render(
      <KanbanCandidateBoard
        candidates={mockCandidates}
        onSelectCandidate={onSelect}
        onAdvanceStatus={onAdvance}
      />,
    )

    expect(screen.getByText('Grace Hopper')).toBeInTheDocument()
    expect(screen.getByText('Claude Shannon')).toBeInTheDocument()

    const submittedColumn = screen.getByTestId('kanban-column-SUBMITTED')
    expect(submittedColumn).toHaveTextContent('Grace Hopper')

    const interviewingColumn = screen.getByTestId('kanban-column-INTERVIEWING')
    expect(interviewingColumn).toHaveTextContent('Claude Shannon')
  })

  it('triggers candidate detail selection when card is clicked', () => {
    const onSelect = vi.fn()
    render(
      <KanbanCandidateBoard
        candidates={mockCandidates}
        onSelectCandidate={onSelect}
        onAdvanceStatus={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByText('Grace Hopper'))
    expect(onSelect).toHaveBeenCalledWith(mockCandidates[0])
  })
})
