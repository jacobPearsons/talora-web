'use client'

import { useMemo, useState } from 'react'
import {
  Bell,
  CheckCheck,
  Radio,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { SkeuomorphicToggle } from '@/components/aceternity'
import { PushNotificationToggle } from '@/components/dashboard/PushNotificationToggle'
import { Alert, Badge, Button, Card, EmptyState, Skeleton } from '@/components/ui'
import { useNotificationPreferences, type DigestCadence } from '@/lib/notification-preferences'
import { useNotifications } from '@/lib/notifications-provider'

type CategoryFilter = 'all' | 'unread' | 'applications' | 'alerts' | 'community' | 'system'

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'applications', label: 'Applications' },
  { id: 'alerts', label: 'Job Alerts' },
  { id: 'community', label: 'Community' },
  { id: 'system', label: 'System' },
]

function classifyType(rawType: string): Exclude<CategoryFilter, 'all' | 'unread'> {
  const upper = rawType.toUpperCase()
  if (upper.includes('APPLICATION') || upper.includes('INTERVIEW')) return 'applications'
  if (upper.includes('JOB') || upper.includes('ALERT')) return 'alerts'
  if (upper.includes('COMMUNITY') || upper.includes('MENTOR') || upper.includes('FORUM')) {
    return 'community'
  }
  return 'system'
}

function formatTimestamp(value: string): string {
  try {
    return new Date(value).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return value
  }
}

export function NotificationCenter() {
  const { items, unreadCount, loading, error, connected, refresh, markRead, markAllRead } =
    useNotifications()
  const { preferences, updatePreferences } = useNotificationPreferences()
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [query, setQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (category === 'unread' && item.read) return false
      if (
        category !== 'all' &&
        category !== 'unread' &&
        classifyType(item.type) !== category
      ) {
        return false
      }
      if (!q) return true
      return `${item.title} ${item.body} ${item.type}`.toLowerCase().includes(q)
    })
  }, [category, items, query])

  async function handleRefresh() {
    setRefreshing(true)
    try {
      await refresh()
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Notification Engine
            </h1>
            <Badge variant={connected ? 'trust' : 'neutral'}>
              <Radio className="mr-1 h-3 w-3" aria-hidden="true" />
              {connected ? 'Live SSE stream' : 'Auto-sync active'}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Real-time application updates, verified job matches, community mentions, and delivery
            preferences.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin motion-reduce:animate-none' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </Button>
          {unreadCount > 0 && (
            <Button variant="primary" size="sm" onClick={() => void markAllRead()}>
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              Mark all read ({unreadCount})
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Feed Column */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search notifications"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search alerts, statuses, or events…"
                className="min-h-11 w-full rounded-lg border border-hairline bg-surface-1 pr-3 pl-9 text-base text-ink outline-none placeholder:text-ink-subtle focus-visible:border-accent-strong focus-visible:ring-2 focus-visible:ring-accent-strong sm:text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Notification categories">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={category === tab.id}
                onClick={() => setCategory(tab.id)}
                className={`inline-flex min-h-11 items-center rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
                  category === tab.id
                    ? 'border-accent-strong bg-accent-strong text-canvas'
                    : 'border-hairline bg-surface-1 text-ink-muted hover:bg-surface-2 hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading notifications feed">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          ) : error ? (
            <Alert variant="error" title="Unable to load notifications">
              <p className="mt-1 text-sm">{error}</p>
            </Alert>
          ) : filteredItems.length === 0 ? (
            <Card className="p-8">
              <EmptyState
                icon={Bell}
                title="No matching notifications"
                description={
                  items.length === 0
                    ? 'You are all caught up. Real-time updates on your applications and saved searches will appear here.'
                    : 'No notifications matched the active filter or search term.'
                }
              />
            </Card>
          ) : (
            <ul className="space-y-3">
              {filteredItems.map((item) => (
                <li key={item.id}>
                  <Card
                    className={`p-4 transition-colors ${
                      !item.read ? 'border-accent-strong/40 bg-surface-1' : 'bg-surface-1/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={!item.read ? 'accent' : 'neutral'}>
                            {classifyType(item.type)}
                          </Badge>
                          <time dateTime={item.createdAt} className="text-xs text-ink-muted">
                            {formatTimestamp(item.createdAt)}
                          </time>
                        </div>
                        <h2
                          className={`text-sm sm:text-base ${
                            item.read ? 'font-medium text-ink' : 'font-semibold text-ink'
                          }`}
                        >
                          {item.title}
                        </h2>
                        <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                          {item.body}
                        </p>
                      </div>

                      {!item.read && (
                        <button
                          type="button"
                          onClick={() => void markRead(item.id)}
                          className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-hairline bg-surface-2 px-3 text-xs font-medium text-ink transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Channel Preferences Column */}
        <div className="space-y-5 lg:col-span-5">
          <Card className="p-5 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-hairline pb-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-2 text-accent-strong">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-ink">Delivery Channels</h2>
                <p className="text-xs text-ink-muted">
                  Powered by Aceternity tactile controls
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">Live In-App Toasts</p>
                  <p className="text-xs text-ink-muted">
                    Show animated toast banners when SSE events arrive.
                  </p>
                </div>
                <SkeuomorphicToggle
                  checked={preferences.inAppToasts}
                  onChange={(inAppToasts) => updatePreferences({ inAppToasts })}
                  label="Live in-app notification toasts"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">Subtle Audio Cues</p>
                  <p className="text-xs text-ink-muted">
                    Soft chime when shortlisted or messaged.
                  </p>
                </div>
                <SkeuomorphicToggle
                  checked={preferences.soundCues}
                  onChange={(soundCues) => updatePreferences({ soundCues })}
                  label="Subtle notification audio cues"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">Quiet Hours (22:00–07:00)</p>
                  <p className="text-xs text-ink-muted">
                    Suppress live toast popups overnight; queue in inbox.
                  </p>
                </div>
                <SkeuomorphicToggle
                  checked={preferences.quietHours}
                  onChange={(quietHours) => updatePreferences({ quietHours })}
                  label="Enable overnight quiet hours"
                />
              </div>

              <div className="border-t border-hairline pt-4">
                <p className="text-sm font-medium text-ink">Email Digest Cadence</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Summary cadence for saved searches &amp; unread updates.
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {(['daily', 'weekly', 'off'] as DigestCadence[]).map((cadence) => (
                    <button
                      key={cadence}
                      type="button"
                      aria-pressed={preferences.emailDigest === cadence}
                      onClick={() => updatePreferences({ emailDigest: cadence })}
                      className={`inline-flex min-h-11 items-center justify-center rounded-lg border px-3 text-xs font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
                        preferences.emailDigest === cadence
                          ? 'border-accent-strong bg-accent-strong text-canvas'
                          : 'border-hairline bg-surface-2 text-ink-muted hover:bg-surface-3 hover:text-ink'
                      }`}
                    >
                      {cadence}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <PushNotificationToggle />
        </div>
      </div>
    </div>
  )
}
