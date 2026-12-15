import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { ThemeProvider } from '../theme-provider'

const originalMatchMedia = window.matchMedia

function mockSystemTheme(prefersDark: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: prefersDark,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

function renderWithToggle() {
  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>,
  )
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme')
    window.localStorage.clear()
  })

  afterEach(() => {
    window.matchMedia = originalMatchMedia
    document.documentElement.removeAttribute('data-theme')
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('applies the system light theme without storing a preference', async () => {
    renderWithToggle()

    await screen.findByRole('button', { name: /switch to dark mode/i })

    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(window.localStorage.getItem('talora-theme')).toBeNull()
  })

  it('applies the system dark theme without storing a preference', async () => {
    mockSystemTheme(true)
    renderWithToggle()

    await screen.findByRole('button', { name: /switch to light mode/i })

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(window.localStorage.getItem('talora-theme')).toBeNull()
  })

  it('uses a stored dark preference without overwriting it', async () => {
    window.localStorage.setItem('talora-theme', 'dark')
    const setItem = vi.spyOn(Storage.prototype, 'setItem')

    renderWithToggle()

    await screen.findByRole('button', { name: /switch to light mode/i })

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(window.localStorage.getItem('talora-theme')).toBe('dark')
    expect(setItem).not.toHaveBeenCalled()
  })

  it('toggles the theme and persists the user choice', async () => {
    const user = userEvent.setup()
    renderWithToggle()

    const button = await screen.findByRole('button', { name: /switch to dark mode/i })
    await user.click(button)

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(window.localStorage.getItem('talora-theme')).toBe('dark')
    expect(button).toHaveAccessibleName(/switch to light mode/i)

    await user.click(button)

    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(window.localStorage.getItem('talora-theme')).toBe('light')
  })

  it('describes the next theme in the accessible name', async () => {
    renderWithToggle()

    expect(
      await screen.findByRole('button', { name: /switch to dark mode/i }),
    ).toBeInTheDocument()
  })

  it('uses a solid high-contrast focus ring', async () => {
    renderWithToggle()

    const button = await screen.findByRole('button')

    expect(button).toHaveClass('focus-visible:ring-accent-strong')
    expect(button.className).not.toContain('ring-accent-strong/40')
  })
})
