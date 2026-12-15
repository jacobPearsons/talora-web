import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { JobSummary } from '@/lib/api/types'
import { JobCard } from '../JobCard'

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
    tags: ['Design', 'Research', 'Figma', 'Extra'],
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

describe('JobCard', () => {
  it('links the whole card and renders the core role details', () => {
    render(<JobCard job={makeJob()} />)

    const link = screen.getByRole('link', {
      name: /senior product designer/i,
    })
    expect(link).toHaveAttribute('href', '/jobs/senior-product-designer')

    expect(
      screen.getByRole('heading', { name: /senior product designer/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Northwind Studio')).toBeInTheDocument()
    expect(screen.getByText('London')).toBeInTheDocument()
    expect(screen.getByText('Remote')).toBeInTheDocument()
    expect(screen.getByText(/70,000/)).toBeInTheDocument()
    expect(screen.getByText(/90,000/)).toBeInTheDocument()
    expect(screen.getByText('Senior')).toBeInTheDocument()
    expect(screen.getByText('Full-time')).toBeInTheDocument()
    expect(screen.getByText('Verified employer')).toBeInTheDocument()
  })

  it('caps tags at three', () => {
    render(<JobCard job={makeJob()} />)

    expect(screen.getByText('Design')).toBeInTheDocument()
    expect(screen.getByText('Research')).toBeInTheDocument()
    expect(screen.getByText('Figma')).toBeInTheDocument()
    expect(screen.queryByText('Extra')).not.toBeInTheDocument()
  })

  it('renders an optimized company logo when a safe source is provided', () => {
    render(
      <JobCard
        job={makeJob({ companyLogo: 'https://cdn.example.com/northwind.png' })}
      />,
    )

    const img = document.querySelector('img')
    expect(img).not.toBeNull()
    expect(decodeURIComponent(img?.getAttribute('src') ?? '')).toContain(
      'https://cdn.example.com/northwind.png',
    )
    expect(screen.queryByText('NS')).not.toBeInTheDocument()
  })

  it('falls back to initials for insecure logo sources', () => {
    render(
      <JobCard
        job={makeJob({ companyLogo: 'http://insecure.example.com/northwind.png' })}
      />,
    )

    expect(document.querySelector('img')).toBeNull()
    expect(screen.getByText('NS')).toBeInTheDocument()
  })

  it('falls back gracefully when salary and logo are missing', () => {
    render(
      <JobCard
        job={makeJob({
          salaryMin: null,
          salaryMax: null,
          companyLogo: null,
          tags: [],
          remote: false,
        })}
      />,
    )

    expect(screen.queryByText(/from|up to|–/i)).not.toBeInTheDocument()
    expect(document.querySelector('img')).toBeNull()
    expect(screen.getByText('NS')).toBeInTheDocument()
    expect(screen.queryByText('Remote')).not.toBeInTheDocument()
  })

  it('shows a single-sided salary when only one bound is present', () => {
    const { rerender } = render(<JobCard job={makeJob({ salaryMax: null })} />)
    expect(screen.getByText(/from/i)).toBeInTheDocument()

    rerender(<JobCard job={makeJob({ salaryMin: null })} />)
    expect(screen.getByText(/up to/i)).toBeInTheDocument()
  })

  it('omits the verification cue for unverified employers', () => {
    render(
      <JobCard
        job={makeJob({
          employer: {
            ...makeJob().employer,
            verificationStatus: 'VETTING',
          },
        })}
      />,
    )

    expect(screen.queryByText('Verified employer')).not.toBeInTheDocument()
  })
})
