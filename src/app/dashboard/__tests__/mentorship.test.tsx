import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MentorshipDashboardPage from '../mentorship/page'
import type { MentorshipMatch } from '@/features/community/types'

const communityApi = vi.hoisted(() => ({
  fetchMyMentorshipMatches: vi.fn(),
  updateMentorshipMatch: vi.fn(),
}))

vi.mock('@/features/community/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/community/api')>()
  return { ...actual, ...communityApi }
})

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => ({
    user: {
      id: 'usr-mentor',
      name: 'Dr. Jane Mentor',
      email: 'jane@example.com',
    },
  }),
}))

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockMatches: MentorshipMatch[] = [
  {
    id: 'match-1',
    mentorId: 'usr-mentor',
    mentor: {
      id: 'usr-mentor',
      name: 'Dr. Jane Mentor',
      headline: 'Principal Engineer',
    },
    menteeId: 'usr-mentee-1',
    mentee: {
      id: 'usr-mentee-1',
      name: 'Devin Mentee',
      headline: 'Frontend Engineer',
    },
    goal: 'Looking to transition to staff-level systems architecture.',
    status: 'PENDING',
    notes: null,
    createdAt: '2026-10-15T10:00:00Z',
    updatedAt: '2026-10-15T10:00:00Z',
  },
  {
    id: 'match-2',
    mentorId: 'usr-mentor',
    mentor: {
      id: 'usr-mentor',
      name: 'Dr. Jane Mentor',
      headline: 'Principal Engineer',
    },
    menteeId: 'usr-mentee-2',
    mentee: {
      id: 'usr-mentee-2',
      name: 'Alex Rivera',
      headline: 'Product Designer',
    },
    goal: 'Refining portfolio and system design craft.',
    status: 'ACCEPTED',
    notes: 'Initial kick-off sync planned. Reviewed portfolio draft.',
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: '2026-10-12T10:00:00Z',
  },
]

describe('MentorshipDashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    communityApi.fetchMyMentorshipMatches.mockReset()
    communityApi.updateMentorshipMatch.mockReset()
  })

  it('renders incoming requests tab and accepts a pending mentorship pairing', async () => {
    const user = userEvent.setup()
    communityApi.fetchMyMentorshipMatches.mockResolvedValue(mockMatches)
    communityApi.updateMentorshipMatch.mockResolvedValue({
      ...mockMatches[0],
      status: 'ACCEPTED',
    })

    renderWithClient(<MentorshipDashboardPage />)

    expect(await screen.findByText('Devin Mentee')).toBeInTheDocument()
    expect(screen.getByText('Alex Rivera')).toBeInTheDocument()

    const acceptBtn = screen.getByRole('button', { name: /^accept$/i })
    await user.click(acceptBtn)

    await waitFor(() =>
      expect(communityApi.updateMentorshipMatch).toHaveBeenCalledWith('match-1', {
        status: 'ACCEPTED',
      }),
    )
  })

  it('displays session notes and allows updating mutual goals for accepted matches', async () => {
    const user = userEvent.setup()
    communityApi.fetchMyMentorshipMatches.mockResolvedValue(mockMatches)
    communityApi.updateMentorshipMatch.mockResolvedValue({
      ...mockMatches[1],
      notes: 'Updated notes with action items.',
    })

    renderWithClient(<MentorshipDashboardPage />)

    expect(await screen.findByText(/initial kick-off sync planned/i)).toBeInTheDocument()

    const notesInput = screen.getByPlaceholderText(/log session notes, mutual goals, and next action items/i)
    await user.clear(notesInput)
    await user.type(notesInput, 'Updated notes with action items.')

    const saveNotesBtn = screen.getByRole('button', { name: /save session notes/i })
    await user.click(saveNotesBtn)

    await waitFor(() =>
      expect(communityApi.updateMentorshipMatch).toHaveBeenCalledWith('match-2', {
        status: 'ACCEPTED',
        notes: 'Updated notes with action items.',
      }),
    )
  })

  it('renders calendar invite download trigger for accepted sessions', async () => {
    communityApi.fetchMyMentorshipMatches.mockResolvedValue(mockMatches)
    renderWithClient(<MentorshipDashboardPage />)

    expect(
      await screen.findByRole('button', { name: /download \.ics calendar invite/i }),
    ).toBeInTheDocument()
  })
})
