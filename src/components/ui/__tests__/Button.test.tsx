import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '../Button'

describe('Button', () => {
  it('defaults to type button and primary variant', () => {
    render(<Button>Apply now</Button>)
    const button = screen.getByRole('button', { name: /apply now/i })
    expect(button).toHaveAttribute('type', 'button')
    expect(button.className).toContain('bg-ink')
  })

  it('renders the accent variant with a distinct accessible hover', () => {
    render(<Button variant="accent">Post a job</Button>)
    const button = screen.getByRole('button')
    expect(button).toHaveClass('bg-accent-strong')
    expect(button).toHaveClass('hover:bg-accent-strong-hover')
    expect(button).not.toHaveClass('hover:bg-accent-strong')
    expect(button.className).not.toContain('bg-accent-strong/90')
  })

  it('shows a busy state while loading', () => {
    render(<Button loading>Saving</Button>)
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })

  it('uses a solid high-contrast focus ring with offset', () => {
    render(<Button>Apply now</Button>)
    const button = screen.getByRole('button')
    expect(button).toHaveClass('focus-visible:ring-accent-strong')
    expect(button).toHaveClass('focus-visible:ring-offset-2')
    expect(button).toHaveClass('focus-visible:ring-offset-canvas')
    expect(button.className).not.toContain('ring-accent-strong/40')
  })

  it('fires onClick', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save job</Button>)
    await user.click(screen.getByRole('button', { name: /save job/i }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('marks disabled buttons', () => {
    render(<Button disabled>Applying…</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })
})
