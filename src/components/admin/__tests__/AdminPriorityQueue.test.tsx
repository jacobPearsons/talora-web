import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { AdminEmployer, EmployerInquiry } from '@/features/admin/types'
import { AdminPriorityQueue } from '../AdminPriorityQueue'

const mockInquiries: EmployerInquiry[] = [
  {
    id: 'inq_1',
    companyName: 'Linearity Corp',
    contactName: 'Sarah Lin',
    contactEmail: 'sarah@linearity.example',
    hiringNeed: 'Founding systems engineer',
    status: 'NEW',
    createdAt: '2026-11-01T08:00:00Z', // > 48 hours ago
    updatedAt: '2026-11-01T08:00:00Z',
  },
]

const mockEmployers: AdminEmployer[] = [
  {
    id: 'emp_1',
    name: 'Vanguard Dynamics',
    slug: 'vanguard-dynamics',
    contactName: 'Alex Rivera',
    contactEmail: 'alex@vanguard.example',
    verificationStatus: 'PENDING',
    verificationChecklist: {},
    website: 'https://vanguard.example',
    createdAt: '2026-11-05T08:00:00Z',
    updatedAt: '2026-11-05T08:00:00Z',
  },
]

describe('AdminPriorityQueue', () => {
  it('flags urgent inquiries older than 48 hours and pending verifications', () => {
    render(
      <AdminPriorityQueue
        inquiries={mockInquiries}
        employers={mockEmployers}
      />,
    )

    expect(screen.getByText('Priority Triage Queue')).toBeInTheDocument()
    expect(screen.getByText('Linearity Corp')).toBeInTheDocument()
    expect(screen.getByText('Vanguard Dynamics')).toBeInTheDocument()
    expect(screen.getByText(/awaiting review > 48h/i)).toBeInTheDocument()
  })
})
