import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SponsorshipInquiryDrawer } from '../SponsorshipInquiryDrawer'

describe('SponsorshipInquiryDrawer', () => {
  it('preselects tier and validates business email', async () => {
    const onClose = vi.fn()
    render(
      <SponsorshipInquiryDrawer
        initialTier="Ecosystem Sponsor"
        isOpen={true}
        onClose={onClose}
      />,
    )

    expect(screen.getByDisplayValue('Ecosystem Sponsor')).toBeInTheDocument()
    const submitBtn = screen.getByRole('button', { name: /submit sponsorship inquiry/i })
    fireEvent.click(submitBtn)

    expect(await screen.findByText(/company name is required/i)).toBeInTheDocument()
  })

  it('submits valid inquiry and notifies user', async () => {
    const onClose = vi.fn()
    const onSuccess = vi.fn()
    render(
      <SponsorshipInquiryDrawer
        initialTier="Ecosystem Sponsor"
        isOpen={true}
        onClose={onClose}
        onSuccess={onSuccess}
      />,
    )

    fireEvent.change(screen.getByLabelText(/company name/i), { target: { value: 'Acme Corp' } })
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'partners@acme.com' } })
    fireEvent.change(screen.getByLabelText(/partnership objectives/i), {
      target: { value: 'We want to sponsor upcoming distributed systems roundtables.' },
    })

    fireEvent.click(screen.getByRole('button', { name: /submit sponsorship inquiry/i }))

    expect(await screen.findByText(/inquiry received/i)).toBeInTheDocument()
    expect(onSuccess).toHaveBeenCalled()
  })
})
