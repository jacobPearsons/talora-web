import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Breadcrumbs } from '../Breadcrumbs'

describe('Breadcrumbs', () => {
  it('renders navigation list with accessible current page marker', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Jobs', href: '/jobs' },
          { label: 'Engineering', href: '/jobs?category=Engineering' },
          { label: 'Senior Platform Engineer' },
        ]}
      />,
    )

    const nav = screen.getByRole('navigation', { name: /breadcrumb/i })
    expect(nav).toBeInTheDocument()

    const current = screen.getByText('Senior Platform Engineer')
    expect(current).toHaveAttribute('aria-current', 'page')

    const jobsLink = screen.getByRole('link', { name: 'Jobs' })
    expect(jobsLink).toHaveAttribute('href', '/jobs')
  })

  it('renders JSON-LD script for search engines', () => {
    const { container } = render(
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'About', href: '/about' },
        ]}
      />,
    )

    const script = container.querySelector('script[type="application/ld+json"]')
    expect(script).not.toBeNull()
    expect(script?.textContent).toContain('"@type":"BreadcrumbList"')
  })
})
