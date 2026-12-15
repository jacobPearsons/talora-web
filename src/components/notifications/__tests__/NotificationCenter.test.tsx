import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '@/lib/toast-provider'
import { NotificationCenter } from '../NotificationCenter'

const mockNotifications = vi.hoisted(() => ({
  items: [
    {
      id: 'n1',
      userId: 'u1',
      type: 'APPLICATION_UPDATED',
      title: 'Application moved to shortlist',
      body: 'Talora hiring review moved your submission forward.',
      data: null,
      read: false,
      createdAt: '2026-12-14T12:00:00.000Z',
    },
    {
      id: 'n2',
      userId: 'u1',
      type: 'JOB_ALERT_MATCH',
      title: '2 new remote staff roles match your alert',
      body: 'Verified openings matching your weekly search.',
      data: null,
      read: true,
      createdAt: '2026-12-13T10:00:00.000Z',
    },
  ],
  unreadCount: 1,
  loading: false,
  error: null as string | null,
  connected: true,
  refresh: vi.fn().mockResolvedValue(undefined),
  markRead: vi.fn().mockResolvedValue(undefined),
  markAllRead: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('@/lib/notifications-provider', () => ({
  useNotifications: () => mockNotifications,
}))

describe('NotificationCenter', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.clearAllMocks()
  })

  it('renders live stream status, notification items, and filter tabs', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <NotificationCenter />
      </ToastProvider>,
    )

    expect(screen.getByRole('heading', { name: /notification engine/i })).toBeInTheDocument()
    expect(screen.getByText(/live sse stream/i)).toBeInTheDocument()
    expect(screen.getByText('Application moved to shortlist')).toBeInTheDocument()
    expect(screen.getByText('2 new remote staff roles match your alert')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /^unread$/i }))
    expect(screen.getByText('Application moved to shortlist')).toBeInTheDocument()
    expect(
      screen.queryByText('2 new remote staff roles match your alert'),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /mark read/i }))
    expect(mockNotifications.markRead).toHaveBeenCalledWith('n1')
  })

  it('toggles Aceternity delivery channel preferences and digest cadence', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <NotificationCenter />
      </ToastProvider>,
    )

    const quietHoursSwitch = screen.getByRole('switch', {
      name: /enable overnight quiet hours/i,
    })
    expect(quietHoursSwitch).toHaveAttribute('aria-checked', 'false')

    await user.click(quietHoursSwitch)
    expect(quietHoursSwitch).toHaveAttribute('aria-checked', 'true')

    await user.click(screen.getByRole('button', { name: /^daily$/i }))

    const stored = JSON.parse(
      window.localStorage.getItem('talora-notification-preferences') || '{}',
    )
    expect(stored.quietHours).toBe(true)
    expect(stored.emailDigest).toBe('daily')
  })
})
