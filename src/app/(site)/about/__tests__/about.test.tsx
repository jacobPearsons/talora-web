import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AboutPage from '../page'

describe('AboutPage', () => {
  it('renders purpose headline and primary calls to action', () => {
    render(<AboutPage />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /a quieter, higher-trust way to find meaningful work/i,
      }),
    ).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /browse curated jobs/i })).toHaveAttribute(
      'href',
      '/jobs',
    )
    expect(screen.getByRole('link', { name: /inquire as an employer/i })).toHaveAttribute(
      'href',
      '/employers/contact',
    )
  })

  it('features all 4 core platform pillars', () => {
    render(<AboutPage />)

    expect(screen.getByRole('heading', { name: 'Verified employers' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Intentional curation' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Responsive communication' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Human-first community' })).toBeInTheDocument()
  })

  it('features the 4-point employer verification standard checkpoints', () => {
    render(<AboutPage />)

    expect(
      screen.getByRole('heading', {
        name: /the 4-point employer verification standard/i,
      }),
    ).toBeInTheDocument()

    expect(screen.getByText('01')).toBeInTheDocument()
    expect(screen.getByText('02')).toBeInTheDocument()
    expect(screen.getByText('03')).toBeInTheDocument()
    expect(screen.getByText('04')).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Corporate registration & standing' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Authenticated domain & lead identity' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Approved budget & compensation bands' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '1-on-1 editorial onboarding interview' }),
    ).toBeInTheDocument()
  })

  it('features the 4-point Talora standard accountability framework', () => {
    render(<AboutPage />)

    expect(
      screen.getByRole('heading', {
        name: /the 4-point talora standard/i,
      }),
    ).toBeInTheDocument()

    expect(screen.getByText('Transparent compensation')).toBeInTheDocument()
    expect(screen.getByText('Zero ghost jobs')).toBeInTheDocument()
    expect(screen.getByText('Guaranteed candidate feedback')).toBeInTheDocument()
    expect(screen.getByText('Seeker privacy & agency')).toBeInTheDocument()
  })
})
