import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { JobSummary, SavedJob } from '@/lib/api/types'
import { SaveJobButton } from '../SaveJobButton'

const authState = vi.hoisted(() => ({
  user: null as {
    id: string
    name: string
    email: string
    role: 'seeker' | 'admin' | 'editor' | 'viewer'
  } | null,
  loading: false,
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

const savedApi = vi.hoisted(() => ({
  fetchSavedJobs: vi.fn(),
  saveJob: vi.fn(),
  removeSavedJob: vi.fn(),
}))

vi.mock('@/features/saved-jobs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/saved-jobs/api')>()
  return { ...actual, ...savedApi }
})

function makeJob(overrides: Partial<JobSummary> = {}): JobSummary {
  return {
    id: 'job-1',
    slug: 'senior-product-designer',
    title: 'Senior Product Designer',
    location: 'London',
    remote: false,
    salaryMin: 70000,
    salaryMax: 90000,
    currency: 'GBP',
    tags: ['Design'],
    category: 'Design',
    seniority: 'Senior',
    employmentType: 'Full-time',
    featured: false,
    postedAt: '2026-10-01T09:00:00.000Z',
    expiresAt: null,
    employer: {
      id: 'employer-1',
      name: 'Northwind Studio',
      slug: 'northwind-studio',
      logoUrl: null,
      website: null,
      industry: null,
      location: null,
      size: null,
      about: null,
      verificationStatus: 'VERIFIED',
    },
    company: 'Northwind Studio',
    companyLogo: null,
    ...overrides,
  }
}

function renderButton(job = makeJob()) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  render(
    <QueryClientProvider client={client}>
      <SaveJobButton job={job} />
    </QueryClientProvider>,
  )

  return { client, job }
}

describe('SaveJobButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authState.user = null
    authState.loading = false
    savedApi.fetchSavedJobs.mockReset()
    savedApi.saveJob.mockReset()
    savedApi.removeSavedJob.mockReset()
    savedApi.fetchSavedJobs.mockResolvedValue([])
  })

  it('asks signed-out visitors to sign in without calling the API', () => {
    renderButton()

    const link = screen.getByRole('link', { name: /sign in to save/i })
    expect(link).toHaveAttribute(
      'href',
      '/login?next=%2Fjobs%2Fsenior-product-designer',
    )
    expect(savedApi.fetchSavedJobs).not.toHaveBeenCalled()
    expect(savedApi.saveJob).not.toHaveBeenCalled()
  })

  it('handles signed-in non-seekers gracefully', () => {
    authState.user = {
      id: 'admin-1',
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    }
    renderButton()

    expect(screen.getByRole('button', { name: /save job/i })).toBeDisabled()
    expect(
      screen.getByText(/saving is available to seeker accounts/i),
    ).toBeInTheDocument()
    expect(savedApi.fetchSavedJobs).not.toHaveBeenCalled()
  })

  it('optimistically saves and removes a job for a seeker', async () => {
    const user = userEvent.setup()
    authState.user = {
      id: 'user-1',
      name: 'Amara Okafor',
      email: 'amara@example.com',
      role: 'seeker',
    }

    let saved: SavedJob[] = []
    savedApi.fetchSavedJobs.mockImplementation(async () => saved)
    savedApi.saveJob.mockImplementation(async (jobId: string) => {
      const entry: SavedJob = {
        id: 'saved-1',
        userId: 'user-1',
        jobId,
        job: makeJob(),
      }
      saved = [entry, ...saved]
      return entry
    })
    savedApi.removeSavedJob.mockImplementation(async (jobId: string) => {
      saved = saved.filter((entry) => entry.jobId !== jobId)
    })

    renderButton()

    const saveButton = await screen.findByRole('button', { name: /save job/i })
    expect(saveButton).toHaveAttribute('aria-pressed', 'false')

    await user.click(saveButton)

    await waitFor(() =>
      expect(savedApi.saveJob).toHaveBeenCalledWith('job-1'),
    )
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /^saved$/i })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    )

    await user.click(screen.getByRole('button', { name: /^saved$/i }))

    await waitFor(() =>
      expect(savedApi.removeSavedJob).toHaveBeenCalledWith('job-1'),
    )
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /save job/i })).toHaveAttribute(
        'aria-pressed',
        'false',
      ),
    )
  })

  it('rolls back an optimistic save when the request fails', async () => {
    const user = userEvent.setup()
    authState.user = {
      id: 'user-1',
      name: 'Amara Okafor',
      email: 'amara@example.com',
      role: 'seeker',
    }
    savedApi.saveJob.mockRejectedValue(new Error('Request failed'))

    renderButton()

    await user.click(await screen.findByRole('button', { name: /save job/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /could not update your saved jobs/i,
    )
    expect(screen.getByRole('button', { name: /save job/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})
