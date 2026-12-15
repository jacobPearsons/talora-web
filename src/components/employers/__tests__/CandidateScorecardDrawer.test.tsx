import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CandidateScorecardDrawer } from '../CandidateScorecardDrawer'
import type { EmployerCandidate } from '@/features/employers/api'
import type { CandidateEvaluation } from '@/features/evaluations/api'

const evaluationsApi = vi.hoisted(() => ({
  fetchEvaluations: vi.fn(),
  submitEvaluation: vi.fn(),
}))

const toast = vi.hoisted(() => ({ showToast: vi.fn() }))

vi.mock('@/features/evaluations/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/evaluations/api')>()
  return {
    ...actual,
    fetchEvaluations: evaluationsApi.fetchEvaluations,
    submitEvaluation: evaluationsApi.submitEvaluation,
  }
})

vi.mock('@/lib/toast-provider', () => ({
  useToast: () => toast,
}))

const candidate: EmployerCandidate = {
  id: 'app-1',
  applicantName: 'Grace Hopper',
  applicantEmail: 'grace@example.com',
  coverLetter: 'I would love to work on compilers with your team.',
  status: 'SHORTLISTED',
  submittedAt: '2026-11-01T10:00:00Z',
  job: { id: 'job-1', title: 'Principal Compiler Engineer', slug: 'principal-compiler' },
}

const existingEvaluation: CandidateEvaluation = {
  id: 'eval-1',
  applicationId: 'app-1',
  evaluatorId: 'user-1',
  technicalScore: 4,
  cultureScore: 5,
  communicationScore: 3,
  recommendation: 'YES',
  notes: 'Strong systems background.',
  createdAt: '2026-11-02T10:00:00Z',
  updatedAt: '2026-11-02T10:00:00Z',
  evaluator: { id: 'user-1', name: 'Alice Director', avatarUrl: null },
}

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

describe('CandidateScorecardDrawer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads and pre-fills the existing evaluation', async () => {
    evaluationsApi.fetchEvaluations.mockResolvedValue([existingEvaluation])

    renderWithClient(<CandidateScorecardDrawer candidate={candidate} onClose={vi.fn()} />)

    await waitFor(() => {
      expect((screen.getByLabelText(/technical proficiency/i) as HTMLSelectElement).value).toBe('4')
    })
    expect((screen.getByLabelText(/culture fit/i) as HTMLSelectElement).value).toBe('5')
    expect((screen.getByLabelText(/communication/i) as HTMLSelectElement).value).toBe('3')
    expect(
      (screen.getByLabelText(/recommendation/i) as HTMLSelectElement).value,
    ).toBe('YES')
    expect((screen.getByLabelText(/evaluation notes/i) as HTMLTextAreaElement).value).toBe(
      'Strong systems background.',
    )
  })

  it('saves the scorecard and closes on success', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    evaluationsApi.fetchEvaluations.mockResolvedValue([])
    evaluationsApi.submitEvaluation.mockResolvedValue(existingEvaluation)

    renderWithClient(<CandidateScorecardDrawer candidate={candidate} onClose={onClose} />)

    await user.selectOptions(screen.getByLabelText(/technical proficiency/i), '4')
    await user.selectOptions(screen.getByLabelText(/recommendation/i), 'STRONG_YES')
    await user.type(screen.getByLabelText(/evaluation notes/i), 'Excellent depth.')
    await user.click(screen.getByRole('button', { name: /save evaluation/i }))

    await waitFor(() => {
      expect(evaluationsApi.submitEvaluation).toHaveBeenCalledWith('app-1', {
        technicalScore: 4,
        cultureScore: 3,
        communicationScore: 3,
        recommendation: 'STRONG_YES',
        notes: 'Excellent depth.',
      })
    })
    expect(toast.showToast).toHaveBeenCalledWith('success', expect.any(String))
    expect(onClose).toHaveBeenCalled()
  })

  it('rejects notes longer than 2000 characters without saving', async () => {
    evaluationsApi.fetchEvaluations.mockResolvedValue([])

    renderWithClient(<CandidateScorecardDrawer candidate={candidate} onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.queryByText(/loading saved evaluation/i)).not.toBeInTheDocument()
    })

    const notes = screen.getByLabelText(/evaluation notes/i)
    fireEvent.change(notes, { target: { value: 'a'.repeat(2001) } })
    fireEvent.click(screen.getByRole('button', { name: /save evaluation/i }))

    expect(evaluationsApi.submitEvaluation).not.toHaveBeenCalled()
    expect(toast.showToast).toHaveBeenCalledWith('error', expect.stringContaining('2000'))
  })

  it('shows an error toast when saving fails', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    evaluationsApi.fetchEvaluations.mockResolvedValue([])
    evaluationsApi.submitEvaluation.mockRejectedValue(new Error('Server unavailable'))

    renderWithClient(<CandidateScorecardDrawer candidate={candidate} onClose={onClose} />)

    await user.click(screen.getByRole('button', { name: /save evaluation/i }))

    await waitFor(() => {
      expect(toast.showToast).toHaveBeenCalledWith('error', 'Server unavailable')
    })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('exposes an accessible modal and closes on Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    evaluationsApi.fetchEvaluations.mockResolvedValue([])

    renderWithClient(<CandidateScorecardDrawer candidate={candidate} onClose={onClose} />)

    const dialog = screen.getByRole('dialog', { name: /scorecard: grace hopper/i })
    expect(dialog).toHaveAttribute('aria-modal', 'true')

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })
})
