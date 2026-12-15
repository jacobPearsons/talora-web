import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { JobCardSkeleton } from '../JobCardSkeleton'

describe('JobCardSkeleton', () => {
  it('renders accessible loading placeholder with aria-busy', () => {
    render(<JobCardSkeleton />)
    const skeleton = screen.getByRole('status')
    expect(skeleton).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText(/loading role details/i)).toBeInTheDocument()
  })
})
