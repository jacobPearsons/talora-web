import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SiteFooter } from '../SiteFooter'

describe('SiteFooter', () => {
  it('renders the verification trust line and copyright', () => {
    render(<SiteFooter />)

    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(
      screen.getByText(/every employer is personally verified by the talora team/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/© \d{4} Talora Community\. All rights reserved\./)).toBeInTheDocument()
  })

  it('renders accessible grouped navigation with the expected links', () => {
    render(<SiteFooter />)

    const jobs = screen.getByRole('navigation', { name: 'Jobs' })
    expect(within(jobs).getByRole('link', { name: /all jobs/i })).toHaveAttribute('href', '/jobs')
    expect(within(jobs).getByRole('link', { name: /saved jobs/i })).toHaveAttribute(
      'href',
      '/dashboard/saved-jobs',
    )

    const resources = screen.getByRole('navigation', { name: 'Resources' })
    expect(within(resources).getByRole('link', { name: /^blog$/i })).toHaveAttribute(
      'href',
      '/blog',
    )
    expect(within(resources).getByRole('link', { name: /^contact$/i })).toHaveAttribute(
      'href',
      '/contact',
    )
    expect(within(resources).getByRole('link', { name: /^privacy$/i })).toHaveAttribute(
      'href',
      '/privacy',
    )

    const company = screen.getByRole('navigation', { name: 'Company' })
    expect(within(company).getByRole('link', { name: /^about$/i })).toHaveAttribute(
      'href',
      '/about',
    )
    expect(within(company).getByRole('link', { name: /for employers/i })).toHaveAttribute(
      'href',
      '/employers',
    )
    expect(within(company).getByRole('link', { name: /employer inquiry/i })).toHaveAttribute(
      'href',
      '/employers/contact',
    )
  })
})
