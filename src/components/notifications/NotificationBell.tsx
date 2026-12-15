'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Bell, CheckCheck, Radio } from 'lucide-react'
import { useNotifications } from '@/lib/notifications-provider'

type BellFilter = 'all' | 'unread' | 'jobs' | 'system'

function relativeTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60_000))
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.round(hours / 24)}d ago`
}

function isJobNotification(type: string) {
  const upper = type.toUpperCase()
  return upper.includes('JOB') || upper.includes('ALERT') || upper.includes('APPLICATION')
}

export function NotificationBell() {
  const { items, unreadCount, loading, error, connected, markRead, markAllRead } =
    useNotifications()
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState<BellFilter>('all')
  const wrapperRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const filteredItems = useMemo(() => {
    if (filter === 'unread') return items.filter((item) => !item.read)
    if (filter === 'jobs') return items.filter((item) => isJobNotification(item.type))
    if (filter === 'system') return items.filter((item) => !isJobNotification(item.type))
    return items
  }, [filter, items])

  useEffect(() => {
    if (!open) return

    function onPointerDown(event: MouseEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="absolute right-1.5 top-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-accent-strong px-1 text-[10px] font-semibold leading-4 text-canvas">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-hairline bg-surface-1 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-ink">Notifications</h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  connected ? 'bg-trust/15 text-trust' : 'bg-surface-2 text-ink-muted'
                }`}
              >
                <Radio className="h-2.5 w-2.5" aria-hidden="true" />
                {connected ? 'Live' : 'Sync'}
              </span>
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={() => void markAllRead()}
                className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Mark all read
              </button>
            ) : null}
          </div>

          {items.length > 0 ? (
            <div className="flex items-center gap-1 border-b border-hairline bg-surface-2/40 px-3 py-1.5">
              {(['all', 'unread', 'jobs', 'system'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`inline-flex min-h-11 items-center rounded-full px-3 text-xs capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
                    filter === tab
                      ? 'bg-accent-strong font-medium text-canvas'
                      : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          ) : null}

          {loading ? (
            <p className="px-4 py-6 text-sm text-ink-muted">Loading notifications…</p>
          ) : error ? (
            <p className="px-4 py-6 text-sm text-ink-muted">{error}</p>
          ) : filteredItems.length === 0 ? (
            <p className="px-4 py-6 text-sm text-ink-muted">You are all caught up.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {filteredItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!item.read) void markRead(item.id)
                    }}
                    className="flex w-full flex-col gap-1 border-b border-hairline px-4 py-3 text-left last:border-0 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span
                        className={item.read ? 'text-sm text-ink' : 'text-sm font-semibold text-ink'}
                      >
                        {item.title}
                      </span>
                      {!item.read ? (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent-strong" />
                      ) : null}
                    </span>
                    <span className="text-xs text-ink-muted">{item.body}</span>
                    <time dateTime={item.createdAt} className="text-[11px] text-ink-muted">
                      {relativeTime(item.createdAt)}
                    </time>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-hairline bg-surface-2/40 px-4 py-2">
            <Link
              href="/dashboard/notifications"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-11 w-full items-center justify-between text-xs font-medium text-accent-strong hover:text-accent-strong-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              <span>Open notification center</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  )
}
