import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  NotificationsProvider,
  mergeNotification,
  useNotifications,
} from '../notifications-provider'
import { setAccessToken } from '../api/client'
import type { NotificationItem } from '../api/types'

const apiMocks = vi.hoisted(() => ({
  fetchNotifications: vi.fn(),
  markNotificationRead: vi.fn(),
  markAllNotificationsRead: vi.fn(),
  notificationsQueryKey: (userId: string | null | undefined) => ['notifications', userId ?? 'anonymous'],
}))
const clientMocks = vi.hoisted(() => ({
  refreshAccessToken: vi.fn().mockResolvedValue(true),
}))
const authState = vi.hoisted(() => ({
  user: { id: 'user-1', name: 'Ada', email: 'ada@example.com', role: 'SEEKER' } as
    | { id: string; name: string; email: string; role: string }
    | null,
}))
const toastMocks = vi.hoisted(() => ({ showToast: vi.fn() }))

vi.mock('@/features/notifications/api', () => apiMocks)
vi.mock('@/lib/auth-provider', () => ({ useAuth: () => ({ user: authState.user }) }))
vi.mock('@/lib/toast-provider', () => ({ useToast: () => toastMocks }))
vi.mock('@/lib/api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/client')>()
  return { ...actual, refreshAccessToken: clientMocks.refreshAccessToken }
})

class MockEventSource {
  static instances: MockEventSource[] = []
  listeners = new Map<string, (event: MessageEvent) => void>()
  onopen: ((event: Event) => void) | null = null
  onerror: ((event: Event) => void) | null = null
  closed = false

  constructor(public url: string) {
    MockEventSource.instances.push(this)
  }

  addEventListener(type: string, listener: (event: MessageEvent) => void) {
    this.listeners.set(type, listener)
  }

  emit(type: string, data: unknown) {
    this.listeners.get(type)?.({ data: JSON.stringify(data) } as MessageEvent)
  }

  close() {
    this.closed = true
  }
}

const item = (id: string, read = false): NotificationItem => ({
  id,
  userId: 'user-1',
  type: 'SYSTEM',
  title: `Title ${id}`,
  body: `Body ${id}`,
  data: null,
  read,
  createdAt: new Date().toISOString(),
})

function Probe() {
  const { items, unreadCount, connected, markRead, markAllRead } = useNotifications()
  return (
    <div>
      <span data-testid="items">{items.map((entry) => entry.id).join(',')}</span>
      <span data-testid="unread">{unreadCount}</span>
      <span data-testid="connected">{connected ? 'yes' : 'no'}</span>
      <button onClick={() => markRead('n1')}>read n1</button>
      <button onClick={() => markAllRead()}>read all</button>
    </div>
  )
}

function renderProvider() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <NotificationsProvider>
        <Probe />
      </NotificationsProvider>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  MockEventSource.instances = []
  vi.stubGlobal('EventSource', MockEventSource)
  setAccessToken('token-1')
  apiMocks.fetchNotifications.mockResolvedValue({
    items: [item('n1'), item('n2', true)],
    unreadCount: 1,
    nextCursor: null,
  })
  apiMocks.markNotificationRead.mockResolvedValue(item('n1', true))
  apiMocks.markAllNotificationsRead.mockResolvedValue({ count: 1 })
})

afterEach(() => {
  authState.user = { id: 'user-1', name: 'Ada', email: 'ada@example.com', role: 'SEEKER' }
  setAccessToken(null)
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('NotificationsProvider', () => {
  it('loads the feed and opens an authenticated stream', async () => {
    renderProvider()

    await waitFor(() => expect(screen.getByTestId('items').textContent).toBe('n1,n2'))
    expect(screen.getByTestId('unread').textContent).toBe('1')
    expect(MockEventSource.instances[0].url).toBe('/api/notifications/stream?token=token-1')
  })

  it('merges a live notification without duplicating ids', async () => {
    renderProvider()
    await waitFor(() => expect(MockEventSource.instances).toHaveLength(1))

    act(() => {
      MockEventSource.instances[0].emit('notification', item('n3'))
      MockEventSource.instances[0].emit('notification', item('n3'))
    })

    await waitFor(() => expect(screen.getByTestId('items').textContent).toBe('n3,n1,n2'))
    expect(screen.getByTestId('unread').textContent).toBe('2')
  })

  it('optimistically marks one notification read', async () => {
    renderProvider()
    await waitFor(() => expect(screen.getByTestId('items').textContent).toBe('n1,n2'))

    await act(async () => {
      screen.getByRole('button', { name: 'read n1' }).click()
    })

    await waitFor(() => expect(screen.getByTestId('unread').textContent).toBe('0'))
    expect(apiMocks.markNotificationRead).toHaveBeenCalledWith('n1')
  })

  it('refreshes the token and reconnects after a stream error', async () => {
    vi.useFakeTimers()
    renderProvider()
    await act(async () => {
      await Promise.resolve()
    })
    expect(MockEventSource.instances).toHaveLength(1)

    act(() => MockEventSource.instances[0].onerror?.(new Event('error')))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })

    expect(clientMocks.refreshAccessToken).toHaveBeenCalled()
    expect(MockEventSource.instances).toHaveLength(2)
  })

  it('does not connect when signed out', async () => {
    authState.user = null
    renderProvider()

    await waitFor(() => expect(apiMocks.fetchNotifications).not.toHaveBeenCalled())
    expect(MockEventSource.instances).toHaveLength(0)
  })

  it('keeps the newest item first and dedupes by id', () => {
    expect(mergeNotification([item('n1')], item('n2')).map((entry) => entry.id)).toEqual(['n2', 'n1'])
    expect(mergeNotification([item('n1')], item('n1')).map((entry) => entry.id)).toEqual(['n1'])
  })
})
