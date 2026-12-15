import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { useFocusTrap } from '../use-focus-trap'

function Trap({
  open,
  onClose,
  children,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
}) {
  const ref = useFocusTrap(open, onClose)
  return (
    <div ref={ref} tabIndex={-1}>
      {children}
    </div>
  )
}

describe('useFocusTrap', () => {
  it('moves initial focus to the first focusable element', () => {
    render(
      <Trap open onClose={vi.fn()}>
        <button type="button">First</button>
        <button type="button">Second</button>
      </Trap>,
    )

    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
  })

  it('wraps Tab from the last focusable element to the first', async () => {
    const user = userEvent.setup()
    render(
      <Trap open onClose={vi.fn()}>
        <button type="button">First</button>
        <button type="button">Second</button>
      </Trap>,
    )

    await user.tab()
    expect(screen.getByRole('button', { name: 'Second' })).toHaveFocus()

    await user.tab()
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
  })

  it('wraps Shift+Tab from the first focusable element to the last', async () => {
    const user = userEvent.setup()
    render(
      <Trap open onClose={vi.fn()}>
        <button type="button">First</button>
        <button type="button">Second</button>
      </Trap>,
    )

    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Second' })).toHaveFocus()
  })

  it('closes on Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <Trap open onClose={onClose}>
        <button type="button">Inside</button>
      </Trap>,
    )

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('locks body scroll while open and restores it on close', () => {
    const { rerender } = render(
      <Trap open onClose={vi.fn()}>
        <button type="button">Inside</button>
      </Trap>,
    )

    expect(document.body.style.overflow).toBe('hidden')

    rerender(
      <Trap open={false} onClose={vi.fn()}>
        <button type="button">Inside</button>
      </Trap>,
    )

    expect(document.body.style.overflow).toBe('')
  })

  it('restores focus to the previously focused element on close', () => {
    const trigger = document.createElement('button')
    trigger.textContent = 'Open'
    document.body.appendChild(trigger)
    trigger.focus()

    const { rerender } = render(
      <Trap open onClose={vi.fn()}>
        <button type="button">Inside</button>
      </Trap>,
    )

    rerender(
      <Trap open={false} onClose={vi.fn()}>
        <button type="button">Inside</button>
      </Trap>,
    )

    expect(document.activeElement).toBe(trigger)
    document.body.removeChild(trigger)
  })

  it('does not steal focus when the close handler identity changes', () => {
    function Harness() {
      const [count, setCount] = useState(0)
      return (
        <>
          <button type="button" onClick={() => setCount((value) => value + 1)}>
            Rerender {count}
          </button>
          <Trap open onClose={() => setCount((value) => value + 1)}>
            <button type="button">First</button>
            <button type="button">Second</button>
          </Trap>
        </>
      )
    }

    render(<Harness />)
    const second = screen.getByRole('button', { name: 'Second' })
    second.focus()

    fireEvent.click(screen.getByRole('button', { name: /rerender/i }))

    expect(second).toHaveFocus()
  })
})
