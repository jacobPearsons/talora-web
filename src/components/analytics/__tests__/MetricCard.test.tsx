import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MetricCard } from '../MetricCard'
import { FunnelChart } from '../FunnelChart'

describe('MetricCard', () => {
  it('renders label, value, and subtext', () => {
    render(
      <MetricCard
        label="Published Jobs"
        value={12}
        subtext="of 15 total listings"
      />,
    )

    expect(screen.getByText('Published Jobs')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('of 15 total listings')).toBeInTheDocument()
  })

  it('renders upward and downward trend indicators with accessible text', () => {
    const { rerender } = render(
      <MetricCard
        label="Verification Velocity"
        value="4h"
        trend={{ direction: 'up', label: '+12% speed' }}
      />,
    )

    expect(screen.getByText(/↑ \+12% speed/)).toBeInTheDocument()

    rerender(
      <MetricCard
        label="Drop-off"
        value="8%"
        trend={{ direction: 'down', label: '-5% drop' }}
      />,
    )

    expect(screen.getByText(/↓ -5% drop/)).toBeInTheDocument()
  })
})

describe('FunnelChart', () => {
  const sampleFunnel = {
    received: 100,
    underReview: 80,
    shortlisted: 40,
    interviewing: 20,
    offered: 10,
    hired: 5,
  }

  it('renders all funnel stage names and percentage calculations', () => {
    render(<FunnelChart data={sampleFunnel} />)

    expect(screen.getAllByText('Received').length).toBe(2)
    expect(screen.getByText('100 (100%)')).toBeInTheDocument()

    expect(screen.getAllByText('Under Review').length).toBe(2)
    expect(screen.getByText('80 (80%)')).toBeInTheDocument()

    expect(screen.getAllByText('Shortlisted').length).toBe(2)
    expect(screen.getByText('40 (40%)')).toBeInTheDocument()

    expect(screen.getAllByText('Interviewing').length).toBe(2)
    expect(screen.getByText('20 (20%)')).toBeInTheDocument()

    expect(screen.getAllByText('Offered').length).toBe(2)
    expect(screen.getByText('10 (10%)')).toBeInTheDocument()

    expect(screen.getAllByText('Hired').length).toBe(2)
    expect(screen.getByText('5 (5%)')).toBeInTheDocument()
  })

  it('provides an accessible data table alternative for screen readers', () => {
    render(<FunnelChart data={sampleFunnel} />)

    const table = screen.getByRole('table', { hidden: true })
    expect(table).toBeInTheDocument()
    expect(screen.getByText('Hiring pipeline candidate conversion stages')).toBeInTheDocument()
  })
})
