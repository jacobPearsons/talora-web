import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { JobSummary } from '@/lib/api/types'

vi.mock('@/lib/api/server', () => ({
  safeServerPage: vi.fn(),
}))

import HomePage from '../(site)/page'
import { safeServerPage } from '@/lib/api/server'

const mockedSafeServerPage = vi.mocked(safeServerPage)

function makeJob(overrides: Partial<JobSummary> = {}): JobSummary {
  return {
    id: 'job-1',
    slug: 'senior-product-designer',
    title: 'Senior Product Designer',
    location: 'London',
    remote: true,
    salaryMin: 70000,
    salaryMax: 90000,
    currency: 'GBP',
    tags: ['Design'],
    category: 'Design',
    seniority: 'Senior',
    employmentType: 'Full-time',
    featured: true,
    postedAt: null,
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

async function renderPage() {
  render(await HomePage())
}

beforeEach(() => {
  mockedSafeServerPage.mockReset()
  mockedSafeServerPage.mockResolvedValue({
    items: [],
    pagination: { total: 0, cursor: null },
  })
})

describe('HomePage', () => {
  it('renders the value proposition, trust line, and primary calls to action', async () => {
    await renderPage()

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /curated work\. real people\./i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/personally verified by the talora team/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /browse verified jobs/i }),
    ).toHaveAttribute('href', '/jobs')
    expect(
      screen.getByRole('link', { name: /for employers/i }),
    ).toHaveAttribute('href', '/employers/contact')
  })

  it('never links to a self-serve post-job flow', async () => {
    await renderPage()

    const hrefs = Array.from(document.querySelectorAll('a')).map((anchor) =>
      anchor.getAttribute('href'),
    )
    expect(hrefs.some((href) => href?.includes('/post-job'))).toBe(false)
    expect(screen.queryByText(/post a job/i)).not.toBeInTheDocument()
  })

  it('renders featured jobs from the API', async () => {
    mockedSafeServerPage.mockResolvedValue({
      items: [makeJob()],
      pagination: { total: 1, cursor: null },
    })

    await renderPage()

    expect(
      screen.getByRole('heading', { name: /senior product designer/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Northwind Studio')).toBeInTheDocument()
    expect(screen.getByText(/remote · london/i)).toBeInTheDocument()
    expect(screen.getByText(/70,000/)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /senior product designer/i }).closest('a'),
    ).toHaveAttribute('href', '/jobs/senior-product-designer')
  })

  it('shows guidance when no featured jobs are available', async () => {
    await renderPage()

    expect(
      screen.getByRole('heading', { name: /featured roles are being curated/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /browse all jobs/i }),
    ).toHaveAttribute('href', '/jobs')
  })

  it('renders platform vital signs and social proof metrics', async () => {
    await renderPage()

    expect(screen.getByText('100%')).toBeInTheDocument()
    expect(screen.getByText('Personally Vetted')).toBeInTheDocument()
    expect(screen.getByText('< 24h')).toBeInTheDocument()
    expect(screen.getByText('Response SLA')).toBeInTheDocument()
    expect(screen.getByText('Zero')).toBeInTheDocument()
    expect(screen.getByText('Ghost Postings')).toBeInTheDocument()
    expect(screen.getByText('3 : 1')).toBeInTheDocument()
    expect(screen.getByText('Signal Ratio')).toBeInTheDocument()
  })

  it('renders the community ecosystem pillars and hub navigation', async () => {
    await renderPage()

    expect(
      screen.getByRole('heading', {
        name: /a sanctuary for deep craft, mentorship, and quiet dialogue/i,
      }),
    ).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /member directory/i })).toHaveAttribute(
      'href',
      '/community/members',
    )
    expect(screen.getByRole('link', { name: /technical mentorship/i })).toHaveAttribute(
      'href',
      '/community/mentorship',
    )
    expect(screen.getByRole('link', { name: /curated discussions/i })).toHaveAttribute(
      'href',
      '/community/forum',
    )
    expect(screen.getByRole('link', { name: /virtual salons & events/i })).toHaveAttribute(
      'href',
      '/community/events',
    )
    expect(screen.getByRole('link', { name: /explore the community hub/i })).toHaveAttribute(
      'href',
      '/community',
    )
  })

  it('renders verified community testimonial experiences', async () => {
    await renderPage()

    expect(
      screen.getByRole('heading', { name: /what happens when the noise disappears/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Marcus Vance')).toBeInTheDocument()
    expect(screen.getByText(/northwind studio \(verified employer\)/i)).toBeInTheDocument()
    expect(screen.getByText('Elena Rostova')).toBeInTheDocument()
    expect(screen.getByText(/verified community member/i)).toBeInTheDocument()
  })
})
