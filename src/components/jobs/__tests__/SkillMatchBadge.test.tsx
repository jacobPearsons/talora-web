import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SkillMatchBadge } from '../SkillMatchBadge'

describe('SkillMatchBadge', () => {
  it('renders the match percentage for a high score', () => {
    render(
      <SkillMatchBadge
        score={85}
        matched={['React', 'TypeScript']}
        missing={['GraphQL']}
      />,
    )

    expect(screen.getByText('85% match')).toBeInTheDocument()
  })

  it('renders the match percentage for a moderate score', () => {
    render(
      <SkillMatchBadge score={50} matched={['React']} missing={['GraphQL']} />,
    )

    expect(screen.getByText('50% match')).toBeInTheDocument()
  })

  it('exposes an accessible label describing the match', () => {
    render(
      <SkillMatchBadge
        score={85}
        matched={['React', 'TypeScript']}
        missing={['GraphQL']}
      />,
    )

    expect(
      screen.getByLabelText(/skill match: 85 percent\. 2 matched, 1 missing/i),
    ).toBeInTheDocument()
  })

  it('lists matched and missing skills in the tooltip', () => {
    render(
      <SkillMatchBadge
        score={85}
        matched={['React', 'TypeScript']}
        missing={['GraphQL']}
      />,
    )

    const tooltip = screen.getByRole('tooltip')
    expect(tooltip).toHaveTextContent('Matched')
    expect(tooltip).toHaveTextContent('React')
    expect(tooltip).toHaveTextContent('TypeScript')
    expect(tooltip).toHaveTextContent('Missing')
    expect(tooltip).toHaveTextContent('GraphQL')
  })
})
