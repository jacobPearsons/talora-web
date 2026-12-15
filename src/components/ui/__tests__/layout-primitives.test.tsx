import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card, Container, Section } from '../index'

describe('layout primitives', () => {
  it('renders a centered container', () => {
    render(<Container>content</Container>)
    expect(screen.getByText('content')).toHaveClass('mx-auto', 'max-w-7xl')
  })

  it('renders a section with vertical rhythm', () => {
    render(<Section>section body</Section>)
    expect(screen.getByText('section body').tagName).toBe('SECTION')
    expect(screen.getByText('section body')).toHaveClass('py-16')
  })

  it('renders a section as a div when requested', () => {
    render(<Section as="div">div body</Section>)
    expect(screen.getByText('div body').tagName).toBe('DIV')
    expect(screen.getByText('div body')).toHaveClass('py-16')
  })

  it('renders a hairline card and a featured variant', () => {
    const { rerender } = render(<Card>card body</Card>)
    expect(screen.getByText('card body')).toHaveClass('border-hairline')
    rerender(<Card featured>card body</Card>)
    expect(screen.getByText('card body')).toHaveClass('border-accent-strong/40', 'bg-surface-2')
    expect(screen.getByText('card body')).not.toHaveClass('border-hairline')
    expect(screen.getByText('card body')).not.toHaveClass('bg-surface-1')
  })
})
