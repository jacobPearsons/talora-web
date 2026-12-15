import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider, useToast, type ToastType } from '../toast-provider'

function Trigger({
  type = 'success',
  message = 'Application sent',
}: {
  type?: ToastType
  message?: string
}) {
  const { showToast } = useToast()
  return (
    <button type="button" onClick={() => showToast(type, message)}>
      Notify me
    </button>
  )
}

function MultiTrigger() {
  const { showToast } = useToast()
  return (
    <>
      <button type="button" onClick={() => showToast('success', 'Application sent')}>
        Send success
      </button>
      <button type="button" onClick={() => showToast('error', 'Something went wrong')}>
        Send error
      </button>
    </>
  )
}

function renderWith(ui: ReactNode) {
  return render(<ToastProvider>{ui}</ToastProvider>)
}

function statusRegion() {
  return within(screen.getByRole('status'))
}

describe('ToastProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // RTL's async wrapper only drains fake timers when a `jest` global exists; this shim bridges
    // Vitest fake timers to RTL so userEvent clicks don't hang.
    vi.stubGlobal('jest', { advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms) })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('shows a success toast and auto-dismisses it after 4000ms', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWith(<Trigger />)

    await user.click(screen.getByRole('button', { name: /notify me/i }))
    expect(statusRegion().getByText('Application sent')).toBeInTheDocument()
    expect(screen.getAllByText('Application sent')).toHaveLength(2)

    act(() => vi.advanceTimersByTime(3999))
    expect(statusRegion().getByText('Application sent')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(1))
    expect(screen.queryByText('Application sent')).not.toBeInTheDocument()
  })

  it('pauses auto-dismiss while hovered and restarts the timer after hover ends', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWith(<Trigger />)

    await user.click(screen.getByRole('button', { name: /notify me/i }))
    const dismiss = screen.getByRole('button', {
      name: 'Dismiss notification: Application sent',
    })
    const toast = dismiss.parentElement
    expect(toast).not.toBeNull()

    await user.hover(toast as HTMLElement)
    act(() => vi.advanceTimersByTime(5000))
    expect(statusRegion().getByText('Application sent')).toBeInTheDocument()

    await user.unhover(toast as HTMLElement)
    act(() => vi.advanceTimersByTime(3999))
    expect(statusRegion().getByText('Application sent')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.queryByText('Application sent')).not.toBeInTheDocument()
  })

  it('pauses auto-dismiss while focused and restarts the timer after focus leaves', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWith(<Trigger />)

    await user.click(screen.getByRole('button', { name: /notify me/i }))
    const dismiss = screen.getByRole('button', {
      name: 'Dismiss notification: Application sent',
    })

    fireEvent.focusIn(dismiss)
    act(() => vi.advanceTimersByTime(5000))
    expect(statusRegion().getByText('Application sent')).toBeInTheDocument()

    fireEvent.focusOut(dismiss)
    act(() => vi.advanceTimersByTime(3999))
    expect(statusRegion().getByText('Application sent')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.queryByText('Application sent')).not.toBeInTheDocument()
  })

  it('keeps an error toast available until it is dismissed', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWith(<MultiTrigger />)

    await user.click(screen.getByRole('button', { name: 'Send error' }))
    act(() => vi.advanceTimersByTime(8000))
    expect(statusRegion().getByText('Something went wrong')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Dismiss notification: Something went wrong' }),
    )
    expect(screen.queryByText('Something went wrong')).not.toBeInTheDocument()
  })

  it('dismisses immediately on manual dismiss and survives a later timer advance', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWith(<Trigger />)

    await user.click(screen.getByRole('button', { name: /notify me/i }))
    expect(statusRegion().getByText('Application sent')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Dismiss notification: Application sent' }),
    )
    expect(screen.queryByText('Application sent')).not.toBeInTheDocument()

    expect(() => act(() => vi.advanceTimersByTime(4000))).not.toThrow()
    expect(screen.queryByText('Application sent')).not.toBeInTheDocument()
  })

  it('renders multiple toasts and announces errors in the same polite region', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWith(<MultiTrigger />)

    await user.click(screen.getByRole('button', { name: 'Send success' }))
    await user.click(screen.getByRole('button', { name: 'Send error' }))

    expect(statusRegion().getByText('Application sent')).toBeInTheDocument()
    expect(statusRegion().getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getAllByText('Application sent')).toHaveLength(2)
    expect(screen.getAllByText('Something went wrong')).toHaveLength(2)
  })

  it('identifies each toast in its dismiss button name without repeating it in aria-describedby', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWith(<Trigger />)

    await user.click(screen.getByRole('button', { name: /notify me/i }))

    const dismiss = screen.getByRole('button', {
      name: 'Dismiss notification: Application sent',
    })
    expect(dismiss).toHaveAttribute(
      'aria-label',
      'Dismiss notification: Application sent',
    )
    expect(dismiss).not.toHaveAttribute('aria-describedby', 'Application sent')
    expect(dismiss).not.toHaveAttribute('aria-describedby')
    expect(dismiss).toHaveClass('h-11', 'w-11')
  })

  it('uses a status live region and does not mark toasts as alerts', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWith(<Trigger />)

    await user.click(screen.getByRole('button', { name: /notify me/i }))

    expect(screen.getByRole('status', { name: 'Notifications' })).toHaveAttribute(
      'aria-live',
      'polite',
    )
    expect(screen.getByRole('status', { name: 'Notifications' })).toHaveAttribute(
      'aria-atomic',
      'true',
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('caps visible toasts at four, dropping the oldest and clearing its timer', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderWith(
      <>
        <Trigger message="First" />
        <Trigger message="Second" />
        <Trigger message="Third" />
        <Trigger message="Fourth" />
        <Trigger message="Fifth" />
      </>,
    )

    const buttons = screen.getAllByRole('button', { name: /notify me/i })
    for (const button of buttons) {
      await user.click(button)
    }

    expect(screen.queryByText('First')).not.toBeInTheDocument()
    expect(statusRegion().getByText('Second')).toBeInTheDocument()
    expect(statusRegion().getByText('Third')).toBeInTheDocument()
    expect(statusRegion().getByText('Fourth')).toBeInTheDocument()
    expect(statusRegion().getByText('Fifth')).toBeInTheDocument()

    expect(() => act(() => vi.advanceTimersByTime(4000))).not.toThrow()
    expect(screen.queryByText('Second')).not.toBeInTheDocument()
    expect(screen.queryByText('Third')).not.toBeInTheDocument()
    expect(screen.queryByText('Fourth')).not.toBeInTheDocument()
    expect(screen.queryByText('Fifth')).not.toBeInTheDocument()
  })
})
