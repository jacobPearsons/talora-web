import Link from 'next/link'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Inbox } from 'lucide-react'
import { Alert, Badge, EmptyState, Skeleton } from '../index'

describe('Badge', () => {
  it('renders a neutral pill by default', () => {
    render(<Badge>New</Badge>)
    const badge = screen.getByText('New')
    expect(badge).toHaveClass('rounded-pill', 'bg-surface-2', 'text-ink-muted')
  })

  it('applies an AA-safe variant and custom className', () => {
    render(
      <Badge variant="trust" className="ml-2">
        Verified
      </Badge>,
    )
    const badge = screen.getByText('Verified')
    expect(badge).toHaveClass('bg-trust', 'text-canvas', 'ml-2')
  })
})

describe('Alert', () => {
  it('renders informational content as a status', () => {
    render(
      <Alert title="Heads up">
        Applications close on Friday.
      </Alert>,
    )
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByText('Heads up')).toBeInTheDocument()
    expect(screen.getByText(/applications close on friday/i)).toBeInTheDocument()
  })

  it('announces errors as an alert', () => {
    render(<Alert variant="error">Something went wrong.</Alert>)
    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/i)
  })
})

describe('Skeleton', () => {
  it('renders a decorative pulsing placeholder', () => {
    const { container } = render(<Skeleton className="h-4 w-24" />)
    const skeleton = container.firstElementChild as HTMLElement
    expect(skeleton).toHaveAttribute('aria-hidden', 'true')
    expect(skeleton).toHaveClass('animate-pulse', 'h-4', 'w-24')
  })
})

describe('EmptyState', () => {
  it('renders a heading, description, and action with a Lucide icon', () => {
    render(
      <EmptyState
        icon={Inbox}
        title="No roles yet"
        description="Our team is curating the next set of openings."
        action={<Link href="/jobs">Browse all jobs</Link>}
      />,
    )
    expect(
      screen.getByRole('heading', { name: /no roles yet/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/curating the next set of openings/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /browse all jobs/i })).toHaveAttribute(
      'href',
      '/jobs',
    )
  })

  it('accepts a custom icon node', () => {
    render(
      <EmptyState
        icon={<svg data-testid="custom-icon" />}
        title="Nothing saved"
      />,
    )
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument()
  })
})
