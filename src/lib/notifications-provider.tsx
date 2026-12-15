'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getAccessToken, refreshAccessToken } from '@/lib/api/client'
import type { NotificationItem } from '@/lib/api/types'
import { useAuth } from '@/lib/auth-provider'
import { useToast } from '@/lib/toast-provider'
import { useNotificationPreferences } from '@/lib/notification-preferences'
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationsQueryKey,
  type NotificationFeed,
} from '@/features/notifications/api'

interface NotificationsContextValue {
  items: NotificationItem[]
  unreadCount: number
  loading: boolean
  error: string | null
  connected: boolean
  refresh: () => Promise<void>
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null)

export function mergeNotification(
  items: NotificationItem[],
  next: NotificationItem,
): NotificationItem[] {
  return [next, ...items.filter((item) => item.id !== next.id)]
}

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const { preferences } = useNotificationPreferences()
  const queryClient = useQueryClient()
  const queryKey = useMemo(() => notificationsQueryKey(user?.id), [user?.id])
  const [connected, setConnected] = useState(false)

  const { data, isLoading, error, refetch } = useQuery({
    queryKey,
    queryFn: () => fetchNotifications(),
    enabled: Boolean(user),
    staleTime: 30_000,
    refetchInterval: connected ? false : 60_000,
  })

  useEffect(() => {
    if (!user) {
      return
    }

    let active = true
    let source: EventSource | null = null
    let timer: ReturnType<typeof setTimeout> | null = null
    let attempt = 0

    const connect = () => {
      if (!active) return
      const token = getAccessToken()
      if (!token) return

      source = new EventSource(`/api/notifications/stream?token=${encodeURIComponent(token)}`)
      source.onopen = () => {
        attempt = 0
        setConnected(true)
      }
      source.addEventListener('notification', (event) => {
        try {
          const notification = JSON.parse((event as MessageEvent).data) as NotificationItem
          queryClient.setQueryData<NotificationFeed>(queryKey, (previous) => {
            const existed = previous?.items.some((item) => item.id === notification.id) ?? false
            const items = mergeNotification(previous?.items ?? [], notification)
            return {
              items,
              unreadCount:
                (previous?.unreadCount ?? 0) + (!notification.read && !existed ? 1 : 0),
              nextCursor: previous?.nextCursor ?? null,
            }
          })
          if (preferences.inAppToasts && !preferences.quietHours) {
            showToast('info', notification.title, {
              actionLabel: 'Open inbox',
              actionHref: '/dashboard/notifications',
            })
          }
        } catch {
          // A malformed event must not tear down a healthy stream.
        }
      })
      source.onerror = () => {
        source?.close()
        source = null
        setConnected(false)
        if (!active) return
        const delay = Math.min(30_000, 1_000 * 2 ** attempt)
        attempt += 1
        timer = setTimeout(async () => {
          if (!active) return
          await refreshAccessToken()
          if (active) connect()
        }, delay)
      }
    }

    connect()

    return () => {
      active = false
      source?.close()
      if (timer) clearTimeout(timer)
      setConnected(false)
    }
  }, [preferences.inAppToasts, preferences.quietHours, user, queryKey, queryClient, showToast])

  const markRead = useCallback(
    async (id: string) => {
      const previous = queryClient.getQueryData<NotificationFeed>(queryKey)
      queryClient.setQueryData<NotificationFeed>(queryKey, (current) => {
        if (!current) return current
        const target = current.items.find((item) => item.id === id)
        const items = current.items.map((item) => (item.id === id ? { ...item, read: true } : item))
        return {
          ...current,
          items,
          unreadCount: target && !target.read ? Math.max(0, current.unreadCount - 1) : current.unreadCount,
        }
      })

      try {
        await markNotificationRead(id)
      } catch {
        if (previous) queryClient.setQueryData(queryKey, previous)
        showToast('error', 'Could not mark notification as read')
      }
    },
    [queryKey, queryClient, showToast],
  )

  const markAllRead = useCallback(async () => {
    const previous = queryClient.getQueryData<NotificationFeed>(queryKey)
    queryClient.setQueryData<NotificationFeed>(queryKey, (current) =>
      current
        ? { ...current, items: current.items.map((item) => ({ ...item, read: true })), unreadCount: 0 }
        : current,
    )

    try {
      await markAllNotificationsRead()
    } catch {
      if (previous) queryClient.setQueryData(queryKey, previous)
      showToast('error', 'Could not mark notifications as read')
    }
  }, [queryKey, queryClient, showToast])

  const refresh = useCallback(async () => {
    await refetch()
  }, [refetch])

  const value = useMemo<NotificationsContextValue>(
    () => ({
      items: data?.items ?? [],
      unreadCount: data?.unreadCount ?? 0,
      loading: isLoading,
      error: error ? 'Notifications are unavailable right now.' : null,
      connected: Boolean(user) && connected,
      refresh,
      markRead,
      markAllRead,
    }),
    [connected, data, error, isLoading, markAllRead, markRead, refresh, user],
  )

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export function useNotifications() {
  const value = useContext(NotificationsContext)
  if (!value) throw new Error('useNotifications must be used within NotificationsProvider')
  return value
}
