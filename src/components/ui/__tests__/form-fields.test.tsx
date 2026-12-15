import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Input } from '../Input'
import { Textarea } from '../Textarea'

describe('form fields', () => {
  it('associates the input label and exposes errors to assistive tech', () => {
    render(<Input label="Work email" error="Enter a valid email" />)
    const input = screen.getByLabelText(/work email/i)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email')
    expect(input).toHaveClass('border-error')
    expect(input).toHaveClass('focus-visible:ring-2')
    expect(input).toHaveClass('focus-visible:ring-accent-strong')
    expect(input).toHaveClass('focus-visible:ring-offset-2')
    expect(input).toHaveClass('focus-visible:ring-offset-canvas')
    expect(input.className).not.toContain('ring-accent-strong/40')
    expect(input).toHaveClass('placeholder:text-ink-muted')
  })

  it('keeps a provided id', () => {
    render(<Input id="company-name" label="Company" />)
    const input = screen.getByLabelText(/company/i)
    expect(input).toHaveAttribute('id', 'company-name')
    expect(input).toHaveClass('border-ink-subtle')
  })

  it('renders a textarea label', () => {
    render(<Textarea label="Role brief" />)
    const textarea = screen.getByLabelText(/role brief/i)
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveClass('border-ink-subtle')
    expect(textarea).toHaveClass('placeholder:text-ink-muted')
    expect(textarea).toHaveClass('focus-visible:ring-2')
    expect(textarea).toHaveClass('focus-visible:ring-accent-strong')
    expect(textarea).toHaveClass('focus-visible:ring-offset-2')
    expect(textarea).toHaveClass('focus-visible:ring-offset-canvas')
    expect(textarea.className).not.toContain('ring-accent-strong/40')
  })

  it('applies accessible focus and placeholder styles to input in default state', () => {
    render(<Input label="Name" />)
    const input = screen.getByLabelText(/name/i)
    expect(input).toHaveClass('border-ink-subtle')
    expect(input).toHaveClass('placeholder:text-ink-muted')
    expect(input).toHaveClass('focus-visible:ring-2')
    expect(input).toHaveClass('focus-visible:ring-accent-strong')
    expect(input.className).not.toContain('ring-accent-strong/40')
  })

  it('applies error border to textarea on error', () => {
    render(<Textarea label="Notes" error="Required" />)
    const textarea = screen.getByLabelText(/notes/i)
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(textarea).toHaveClass('border-error')
  })

  it('generates unique ids for inputs sharing the same label', () => {
    render(
      <>
        <Input label="Work email" error="First error" />
        <Input label="Work email" error="Second error" />
      </>,
    )
    const inputs = screen.getAllByLabelText(/work email/i)
    const alerts = screen.getAllByRole('alert')

    expect(inputs[0]).toHaveAttribute('id')
    expect(inputs[1]).toHaveAttribute('id')
    expect(inputs[0].id).not.toBe(inputs[1].id)
    expect(alerts[0].id).not.toBe(alerts[1].id)
    expect(inputs[0]).toHaveAttribute('aria-describedby', alerts[0].id)
    expect(inputs[1]).toHaveAttribute('aria-describedby', alerts[1].id)
  })

  it('points aria-describedby at the rendered error node', () => {
    render(<Input label="Work email" error="Enter a valid email" />)
    const input = screen.getByLabelText(/work email/i)
    const alert = screen.getByRole('alert')
    expect(input).toHaveAttribute('aria-describedby', alert.id)
  })

  it('links hint and error text to the field', () => {
    render(<Input label="Work email" hint="Use your company address" />)
    const input = screen.getByLabelText(/work email/i)
    const hint = screen.getByText(/use your company address/i)
    expect(input).toHaveAttribute('aria-describedby', hint.id)
  })

  it('marks required fields for assistive tech', () => {
    render(<Input label="Full name" required />)
    const input = screen.getByLabelText(/full name/i)
    expect(input).toBeRequired()
  })

  it('does not use legacy hairline borders or subtle text in default fields', () => {
    render(
      <>
        <Input label="Name" />
        <Textarea label="Notes" />
      </>,
    )
    const input = screen.getByLabelText(/name/i)
    const textarea = screen.getByLabelText(/notes/i)

    for (const field of [input, textarea]) {
      expect(field.className).not.toContain('border-hairline')
      expect(field.className).not.toContain('text-ink-subtle')
      expect(field.className).not.toContain('ring-accent-strong/40')
    }
  })
})
