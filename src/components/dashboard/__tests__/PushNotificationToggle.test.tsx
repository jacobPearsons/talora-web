import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PushNotificationToggle } from '../PushNotificationToggle'

vi.mock('@/lib/toast-provider', () => ({
  useToast: () => ({ showToast: vi.fn() }),
}))

vi.mock('@/features/push/api', () => ({
  registerPushSubscription: vi.fn(),
  removePushSubscription: vi.fn(),
}))

describe('PushNotificationToggle', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'serviceWorker', {
      value: {
        ready: Promise.resolve({
          pushManager: {
            getSubscription: () => Promise.resolve(null),
          },
        }),
      },
      configurable: true,
    })

    Object.defineProperty(window, 'PushManager', {
      value: function PushManager() {},
      configurable: true,
    })

    vi.stubGlobal('Notification', {
      requestPermission: vi.fn().mockResolvedValue('granted'),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('renders an accessible push notification switch once support is detected', async () => {
    render(<PushNotificationToggle />)

    const toggle = await screen.findByRole('switch', {
      name: 'Browser push notifications',
    })

    expect(toggle).toBeInTheDocument()
    expect(toggle).toHaveAttribute('aria-checked', 'false')
  })
})
