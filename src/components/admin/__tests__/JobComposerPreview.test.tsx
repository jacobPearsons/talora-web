import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { JobComposerPreview, type JobComposerFormPreviewState } from '../JobComposerPreview'

const mockState: JobComposerFormPreviewState = {
  title: 'Principal Distributed Systems Engineer',
  category: 'Software Engineering',
  seniority: 'Staff / Principal',
  employmentType: 'Full-time',
  location: 'Remote, US',
  remote: true,
  salaryMin: '220000',
  salaryMax: '260000',
  currency: 'USD',
  description: 'Design resilient multi-region database replication protocols.',
  requirements: '10+ years distributed systems\nRust / Go expertise',
  responsibilities: 'Lead architecture council',
  tags: 'Distributed Systems, Rust, High Scale',
  featured: true,
}

describe('JobComposerPreview', () => {
  it('renders realistic seeker view with formatted compensation and tags', () => {
    render(<JobComposerPreview formState={mockState} employerName="Talora Labs" />)

    expect(screen.getByText('Principal Distributed Systems Engineer')).toBeInTheDocument()
    expect(screen.getByText('Talora Labs')).toBeInTheDocument()
    expect(screen.getByText('$220,000–$260,000')).toBeInTheDocument()
    expect(screen.getByText('Remote, US')).toBeInTheDocument()
  })
})
