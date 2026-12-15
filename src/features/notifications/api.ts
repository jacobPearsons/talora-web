import { apiGet, apiPost } from '@/lib/api/client'
import type { NotificationItem } from '@/lib/api/types'

export interface NotificationFeed {
  items: NotificationItem[]
  unreadCount: number
  nextCursor: string | null
}

export function notificationsQueryKey(userId: string | null | undefined) {
  return ['notifications', userId ?? 'anonymous'] as const
}

export async function fetchNotifications(limit = 20): Promise<NotificationFeed> {
  const feed = await apiGet<NotificationFeed>(`/notifications?limit=${limit}`)
  return {
    items: feed.items,
    unreadCount: feed.unreadCount,
    nextCursor: feed.nextCursor ?? null,
  }
}

export async function markNotificationRead(id: string): Promise<NotificationItem> {
  return apiPost<NotificationItem>(`/notifications/${encodeURIComponent(id)}/read`)
}

export async function markAllNotificationsRead(): Promise<{ count: number }> {
  return apiPost<{ count: number }>('/notifications/read-all')
}
