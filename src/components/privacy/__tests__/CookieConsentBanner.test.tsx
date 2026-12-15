import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { CookieConsentProvider } from '@/lib/cookie-consent'
import { CookieConsentBanner } from '../CookieConsentBanner'
import { OpenCookieSettingsButton } from '../OpenCookieSettingsButton'

describe('CookieConsentBanner', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('shows bottom cookie policy popup on first visit and persists Accept all decision', async () => {
    const user = userEvent.setup()
    render(
      <CookieConsentProvider>
        <CookieConsentBanner />
      </CookieConsentProvider>,
    )

    const dialog = screen.getByRole('dialog', {
      name: /cookie policy and privacy preferences/i,
    })
    expect(dialog).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /read cookie policy/i })).toHaveAttribute(
      'href',
      '/privacy#cookies',
    )

    await user.click(screen.getByRole('button', { name: /accept all/i }))

    const stored = JSON.parse(window.localStorage.getItem('talora-cookie-consent') || '{}')
    expect(stored.decided).toBe(true)
    expect(stored.preferences).toBe(true)
    expect(stored.analytics).toBe(true)
    expect(stored.notifications).toBe(true)
    expect(
      screen.queryByRole('dialog', { name: /cookie policy and privacy preferences/i }),
    ).not.toBeInTheDocument()
  })

  it('allows customizing granular categories and reopening from footer button', async () => {
    const user = userEvent.setup()
    render(
      <CookieConsentProvider>
        <OpenCookieSettingsButton />
        <CookieConsentBanner />
      </CookieConsentProvider>,
    )

    await user.click(screen.getByRole('button', { name: /customize cookies/i }))

    const analyticsSwitch = screen.getByRole('switch', {
      name: /first-party product diagnostics/i,
    })
    expect(analyticsSwitch).toHaveAttribute('aria-checked', 'false')

    await user.click(analyticsSwitch)
    expect(analyticsSwitch).toHaveAttribute('aria-checked', 'true')

    await user.click(screen.getByRole('button', { name: /save preferences/i }))

    const stored = JSON.parse(window.localStorage.getItem('talora-cookie-consent') || '{}')
    expect(stored.decided).toBe(true)
    expect(stored.analytics).toBe(true)
    expect(stored.preferences).toBe(false)

    await user.click(screen.getByRole('button', { name: /cookie preferences/i }))
    expect(
      screen.getByRole('dialog', { name: /cookie policy and privacy preferences/i }),
    ).toBeInTheDocument()
  })
})
