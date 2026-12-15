import { describe, expect, it } from 'vitest'
import type { JobDetail } from '@/lib/api/types'
import {
  buildJobPostingJsonLd,
  buildJobPostingMetadata,
  normalizeEmploymentType,
  serializeJsonLd,
} from '../seo'

function makeJob(overrides: Partial<JobDetail> = {}): JobDetail {
  return {
    id: 'job-1',
    slug: 'senior-product-designer',
    title: 'Senior Product Designer',
    location: 'London',
    remote: false,
    salaryMin: 70000,
    salaryMax: 90000,
    currency: 'GBP',
    tags: ['Design', 'Research'],
    category: 'Design',
    seniority: 'Senior',
    employmentType: 'Full-time',
    featured: true,
    postedAt: '2026-10-01T09:00:00.000Z',
    expiresAt: '2026-11-01T09:00:00.000Z',
    employer: {
      id: 'employer-1',
      name: 'Northwind Studio',
      slug: 'northwind-studio',
      logoUrl: 'https://cdn.example.com/northwind.png',
      website: 'https://northwind.example.com',
      industry: 'Design',
      location: 'London',
      size: '11-50',
      about: null,
      verificationStatus: 'VERIFIED',
    },
    company: 'Northwind Studio',
    companyLogo: 'https://cdn.example.com/northwind.png',
    description: 'We are looking for a senior designer to shape our product.',
    requirements: ['Five years of product design experience'],
    responsibilities: ['Own the end-to-end design process'],
    industry: 'Design',
    status: 'PUBLISHED',
    createdAt: '2026-09-30T09:00:00.000Z',
    updatedAt: '2026-10-01T09:00:00.000Z',
    ...overrides,
  }
}

describe('buildJobPostingJsonLd', () => {
  it('builds a complete JobPosting with salary and address data', () => {
    const job = makeJob()
    const jsonLd = buildJobPostingJsonLd(job)

    expect(jsonLd).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: 'Senior Product Designer',
      description: job.description,
      datePosted: '2026-10-01T09:00:00.000Z',
      employmentType: 'FULL_TIME',
      hiringOrganization: {
        '@type': 'Organization',
        name: 'Northwind Studio',
        sameAs: 'https://northwind.example.com',
        logo: 'https://cdn.example.com/northwind.png',
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'London',
        },
      },
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: 'GBP',
        value: {
          '@type': 'QuantitativeValue',
          minValue: 70000,
          maxValue: 90000,
          unitText: 'YEAR',
        },
      },
      validThrough: '2026-11-01T09:00:00.000Z',
    })

    expect(jsonLd).not.toHaveProperty('jobLocationType')
  })

  it('marks remote roles as TELECOMMUTE without inventing a location', () => {
    const jsonLd = buildJobPostingJsonLd(makeJob({ remote: true }))

    expect(jsonLd.jobLocationType).toBe('TELECOMMUTE')
    expect(jsonLd).not.toHaveProperty('jobLocation')
  })

  it('omits optional fields when the job has no salary, expiry, website, or logo', () => {
    const job = makeJob({
      salaryMin: null,
      salaryMax: null,
      expiresAt: null,
      location: '',
      companyLogo: null,
      employer: {
        ...makeJob().employer,
        website: null,
        logoUrl: null,
      },
    })
    const jsonLd = buildJobPostingJsonLd(job)

    expect(jsonLd).not.toHaveProperty('baseSalary')
    expect(jsonLd).not.toHaveProperty('validThrough')
    expect(jsonLd).not.toHaveProperty('jobLocation')
    expect(jsonLd.hiringOrganization).not.toHaveProperty('sameAs')
    expect(jsonLd.hiringOrganization).not.toHaveProperty('logo')
  })

  it('falls back to createdAt when postedAt is missing and keeps a single salary bound', () => {
    const jsonLd = buildJobPostingJsonLd(
      makeJob({ postedAt: null, salaryMax: null }),
    )

    expect(jsonLd.datePosted).toBe('2026-09-30T09:00:00.000Z')
    expect(jsonLd.baseSalary?.value).toMatchObject({
      minValue: 70000,
      unitText: 'YEAR',
    })
    expect(jsonLd.baseSalary?.value).not.toHaveProperty('maxValue')
  })
})

describe('normalizeEmploymentType', () => {
  it('maps common labels to schema.org enums', () => {
    expect(normalizeEmploymentType('Full-time')).toBe('FULL_TIME')
    expect(normalizeEmploymentType('Part time')).toBe('PART_TIME')
    expect(normalizeEmploymentType('Contract')).toBe('CONTRACTOR')
    expect(normalizeEmploymentType('Internship')).toBe('INTERN')
  })

  it('handles empty and unknown values', () => {
    expect(normalizeEmploymentType(null)).toBeUndefined()
    expect(normalizeEmploymentType('   ')).toBeUndefined()
    expect(normalizeEmploymentType('Shift work')).toBe('Shift work')
  })
})

describe('serializeJsonLd', () => {
  it('escapes characters that could break out of a script element', () => {
    const description = 'Close </script><script>alert(1)</script>\u2028next'
    const serialized = serializeJsonLd({ description })

    expect(serialized).not.toContain('<')
    expect(serialized).toContain('\\u003c/script>')
    expect(serialized).toContain('\\u2028')
    expect(JSON.parse(serialized)).toEqual({ description })
  })
})

describe('buildJobPostingMetadata', () => {
  it('generates complete OpenGraph metadata with employer attribution', () => {
    const meta = buildJobPostingMetadata({
      title: 'Senior Platform Engineer',
      company: 'Acme Corp',
      location: 'Remote',
      description: 'Lead infrastructure projects.',
      slug: 'senior-platform-engineer-acme',
    })

    expect(meta.openGraph?.title).toContain('Senior Platform Engineer at Acme Corp')
    expect((meta.openGraph as { type?: string })?.type).toBe('article')
    expect((meta.twitter as { card?: string })?.card).toBe('summary_large_image')
  })
})
