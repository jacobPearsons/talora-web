import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BrandPreloader } from '../BrandPreloader'

describe('BrandPreloader', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    document.documentElement.style.overflow = ''
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.documentElement.style.overflow = ''
  })

  it('renders progressive verification stages and dismisses immediately on Skip intro', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<BrandPreloader durationMs={5000} onComplete={onComplete} />)

    expect(screen.getByTestId('brand-preloader')).toBeInTheDocument()
    expect(screen.getByTestId('brand-preloader')).toHaveAttribute('data-state', 'active')
    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(screen.getByText(/verifying employer trust registry/i)).toBeInTheDocument()
    expect(screen.getByText(/syncing real-time notification stream/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /skip intro/i }))

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(window.sessionStorage.getItem('talora-preloader-seen')).toBe('1')
    expect(screen.queryByTestId('brand-preloader')).not.toBeInTheDocument()
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('dismisses cleanly on Escape key press', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<BrandPreloader durationMs={5000} onComplete={onComplete} />)

    expect(screen.getByTestId('brand-preloader')).toBeInTheDocument()
    await user.keyboard('{Escape}')

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(window.sessionStorage.getItem('talora-preloader-seen')).toBe('1')
    expect(screen.queryByTestId('brand-preloader')).not.toBeInTheDocument()
  })

  it('advances verification stages, enters smooth exit veil, auto-dismisses, and stays hidden for the rest of the session', () => {
    vi.useFakeTimers()
    const onComplete = vi.fn()
    const { rerender } = render(<BrandPreloader durationMs={600} onComplete={onComplete} />)

    expect(screen.getByTestId('brand-preloader')).toBeInTheDocument()
    expect(screen.getByText('33%')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(220)
    })
    expect(screen.getByText('67%')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(screen.getByTestId('brand-preloader')).toHaveAttribute('data-state', 'exiting')
    expect(screen.getByText('100%')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(200)
    })

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(window.sessionStorage.getItem('talora-preloader-seen')).toBe('1')
    expect(screen.queryByTestId('brand-preloader')).not.toBeInTheDocument()

    rerender(<BrandPreloader durationMs={600} />)
    expect(screen.queryByTestId('brand-preloader')).not.toBeInTheDocument()
  })

  it('respects reduced motion by bypassing auto-display while still allowing forceVisible previews', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    const { rerender } = render(<BrandPreloader durationMs={600} />)
    expect(screen.queryByTestId('brand-preloader')).not.toBeInTheDocument()
    expect(window.sessionStorage.getItem('talora-preloader-seen')).toBe('1')

    rerender(<BrandPreloader durationMs={600} forceVisible />)
    expect(screen.getByTestId('brand-preloader')).toBeInTheDocument()
    expect(screen.getByText('100%')).toBeInTheDocument()
  })
})
