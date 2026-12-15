import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ApplicationStageTimeline } from '../ApplicationStageTimeline'

describe('ApplicationStageTimeline', () => {
  it('highlights stages up to INTERVIEWING as completed or active', () => {
    render(<ApplicationStageTimeline currentStatus="INTERVIEWING" />)

    expect(screen.getByText('Submitted')).toBeInTheDocument()
    expect(screen.getByText('Reviewing')).toBeInTheDocument()
    expect(screen.getByText('Interviewing')).toBeInTheDocument()

    const currentStep = screen.getByTestId('step-INTERVIEWING')
    expect(currentStep).toHaveAttribute('data-current', 'true')
  })

  it('handles terminal WITHDRAWN status with compassionate indicator', () => {
    render(<ApplicationStageTimeline currentStatus="WITHDRAWN" />)

    expect(screen.getByText('Application Withdrawn')).toBeInTheDocument()
  })

  it('handles terminal REJECTED status cleanly', () => {
    render(<ApplicationStageTimeline currentStatus="REJECTED" />)

    expect(screen.getByText('Not Selected')).toBeInTheDocument()
  })
})
