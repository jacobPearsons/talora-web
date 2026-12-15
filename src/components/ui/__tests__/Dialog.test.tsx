import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Dialog } from '../Dialog'

describe('Dialog', () => {
  it('renders an accessible modal with its title', () => {
    render(
      <Dialog open onClose={vi.fn()} title="Start a discussion">
        <p>Body</p>
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog', { name: /start a discussion/i })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  })

  it('closes on Escape', async () => {
    const onClose = vi.fn()
    const user = userEvent.setup()
    render(
      <Dialog open onClose={onClose} title="Test dialog">
        <button>Focus me</button>
      </Dialog>,
    )
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('restores focus to the trigger when unmounted', () => {
    const trigger = document.createElement('button')
    trigger.textContent = 'Open'
    document.body.appendChild(trigger)
    trigger.focus()

    const { unmount } = render(
      <Dialog open onClose={vi.fn()} title="Test dialog">
        <button>Inner</button>
      </Dialog>,
    )

    unmount()
    expect(document.activeElement).toBe(trigger)
    document.body.removeChild(trigger)
  })

  it('closes when the overlay is clicked', () => {
    const onClose = vi.fn()
    render(
      <Dialog open onClose={onClose} title="Test dialog">
        <p>Body</p>
      </Dialog>,
    )
    fireEvent.click(screen.getByRole('dialog').parentElement as HTMLElement)
    expect(onClose).toHaveBeenCalledOnce()
  })
})
