import { render, screen } from '@testing-library/react'
import { Inbox } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { StatCard } from '../StatCard'

describe('StatCard', () => {
  it('renders label, value, and icon', () => {
    render(<StatCard label="Total Items" value={42} icon={Inbox} />)

    expect(screen.getByText('Total Items')).toBeInTheDocument()
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('renders optional description when provided', () => {
    render(
      <StatCard
        label="Pending Reviews"
        value="15"
        icon={Inbox}
        description="Awaiting action"
      />,
    )

    expect(screen.getByText('Pending Reviews')).toBeInTheDocument()
    expect(screen.getByText('15')).toBeInTheDocument()
    expect(screen.getByText('Awaiting action')).toBeInTheDocument()
  })

  it('renders as accessible link when href is passed', () => {
    render(
      <StatCard
        label="Inquiries"
        value={7}
        icon={Inbox}
        href="/admin/inquiries"
      />,
    )

    const link = screen.getByRole('link', { name: /inquiries/i })
    expect(link).toHaveAttribute('href', '/admin/inquiries')
    expect(link).toHaveTextContent('7')
  })
})
