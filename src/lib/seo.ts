import type { Metadata } from 'next'
import type { JobDetail } from '@/lib/api/types'

export interface JobPostingJsonLd {
  '@context': 'https://schema.org'
  '@type': 'JobPosting'
  title: string
  description: string
  datePosted: string
  employmentType?: string
  hiringOrganization: {
    '@type': 'Organization'
    name: string
    sameAs?: string
    logo?: string
  }
  jobLocation?: {
    '@type': 'Place'
    address: {
      '@type': 'PostalAddress'
      addressLocality: string
    }
  }
  jobLocationType?: 'TELECOMMUTE'
  baseSalary?: {
    '@type': 'MonetaryAmount'
    currency: string
    value: {
      '@type': 'QuantitativeValue'
      minValue?: number
      maxValue?: number
      unitText: 'YEAR'
    }
  }
  validThrough?: string
}

const EMPLOYMENT_TYPES: Record<string, string> = {
  fulltime: 'FULL_TIME',
  permanent: 'FULL_TIME',
  parttime: 'PART_TIME',
  contract: 'CONTRACTOR',
  contractor: 'CONTRACTOR',
  contracting: 'CONTRACTOR',
  freelance: 'CONTRACTOR',
  temporary: 'TEMPORARY',
  temp: 'TEMPORARY',
  internship: 'INTERN',
  intern: 'INTERN',
  volunteer: 'VOLUNTEER',
  perdiem: 'PER_DIEM',
  other: 'OTHER',
}

export function normalizeEmploymentType(value: string | null | undefined): string | undefined {
  if (!value) return undefined

  const trimmed = value.trim()
  if (!trimmed) return undefined

  return EMPLOYMENT_TYPES[trimmed.toLowerCase().replace(/[^a-z]/g, '')] ?? trimmed
}

export function buildJobPostingJsonLd(job: JobDetail): JobPostingJsonLd {
  const logo = job.companyLogo ?? job.employer.logoUrl
  const website = job.employer.website
  const employmentType = normalizeEmploymentType(job.employmentType)
  const salaryCurrency = job.currency || 'USD'

  const jsonLd: JobPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.postedAt ?? job.createdAt,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company,
      ...(website ? { sameAs: website } : {}),
      ...(logo ? { logo } : {}),
    },
  }

  if (employmentType) jsonLd.employmentType = employmentType

  if (job.remote) {
    jsonLd.jobLocationType = 'TELECOMMUTE'
  } else if (job.location) {
    jsonLd.jobLocation = {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location,
      },
    }
  }

  if (job.salaryMin !== null || job.salaryMax !== null) {
    jsonLd.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: salaryCurrency,
      value: {
        '@type': 'QuantitativeValue',
        ...(job.salaryMin !== null ? { minValue: job.salaryMin } : {}),
        ...(job.salaryMax !== null ? { maxValue: job.salaryMax } : {}),
        unitText: 'YEAR',
      },
    }
  }

  if (job.expiresAt) jsonLd.validThrough = job.expiresAt

  return jsonLd
}

export function serializeJsonLd(value: unknown): string {
  return (JSON.stringify(value) ?? '')
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

export function buildJobPostingMetadata(job: {
  title: string
  company: string
  location?: string
  description: string
  slug: string
}): Metadata {
  const details = job.description.replace(/\s+/g, ' ').trim()
  const summary = `${job.title} at ${job.company}${job.location ? ` in ${job.location}` : ''}. ${details}`
  const desc = summary.length > 158 ? `${summary.slice(0, 155)}…` : summary

  return {
    title: `${job.title} at ${job.company}`,
    description: desc,
    openGraph: {
      title: `${job.title} at ${job.company} · Talora Community`,
      description: desc,
      type: 'article',
      url: `/jobs/${job.slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${job.title} at ${job.company}`,
      description: desc,
    },
  }
}
