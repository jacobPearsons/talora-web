import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { QuickApplyModal } from '../QuickApplyModal'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const mockJob = {
  id: 'job_123',
  title: 'Staff Fullstack Engineer',
  slug: 'staff-fullstack-engineer',
  employer: { name: 'Acme Health', logoUrl: null },
  location: 'Remote, US',
  remoteType: 'REMOTE',
  salaryMin: 160000,
  salaryMax: 190000,
  currency: 'USD',
}

vi.mock('@/features/applications/api', () => ({
  submitApplication: vi.fn().mockResolvedValue({ id: 'app_1', status: 'SUBMITTED' }),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => ({
    user: {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      resumeFileName: 'ada-resume.pdf',
    },
  }),
}))

describe('QuickApplyModal', () => {
  it('renders preloaded seeker resume and handles submission', async () => {
    const onClose = vi.fn()
    const onSuccess = vi.fn()
    const client = new QueryClient()

    render(
      <QueryClientProvider client={client}>
        <QuickApplyModal
          job={mockJob}
          isOpen={true}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      </QueryClientProvider>,
    )

    expect(screen.getByText('Staff Fullstack Engineer')).toBeInTheDocument()
    expect(screen.getByText('ada-resume.pdf')).toBeInTheDocument()

    const submitBtn = screen.getByRole('button', { name: /submit application/i })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledTimes(1)
    })
  })
})
