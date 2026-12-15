'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { BellRing } from 'lucide-react'
import { useToast } from '@/lib/toast-provider'
import { registerPushSubscription, removePushSubscription } from '@/features/push/api'

function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window
  )
}

const subscribe = () => () => {}
const getSnapshot = () => isPushSupported()
const getServerSnapshot = () => false

export function PushNotificationToggle() {
  const { showToast } = useToast()
  const supported = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!supported) return

    let cancelled = false

    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => {
        if (!cancelled && subscription) setEnabled(true)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [supported])

  async function handleToggle() {
    if (loading) return
    setLoading(true)

    try {
      const registration = await navigator.serviceWorker.ready
      const existing = await registration.pushManager.getSubscription()

      if (enabled) {
        if (existing) {
          await existing.unsubscribe()
          await removePushSubscription(existing)
        }
        setEnabled(false)
        showToast('info', 'Browser push notifications turned off.')
        return
      }

      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        showToast('error', 'Notification permission was not granted.')
        return
      }

      const subscription =
        existing ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || undefined,
        }))

      await registerPushSubscription(subscription)
      setEnabled(true)
      showToast('success', 'Browser push notifications enabled.')
    } catch {
      showToast('error', 'Could not update push notifications. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!supported) return null

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-hairline bg-surface-1 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-accent-strong">
          <BellRing className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-base font-semibold text-ink">Browser Push Notifications</h3>
          <p className="mt-1 text-xs text-ink-muted">
            Get notified about new matches and application updates, even when Talora is closed.
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="Browser push notifications"
        disabled={loading}
        onClick={handleToggle}
        className={`relative inline-flex h-11 w-16 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-60 ${
          enabled ? 'border-accent-strong bg-accent-strong' : 'border-hairline bg-surface-2'
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute left-1 h-9 w-9 rounded-full bg-canvas shadow-xs transition-transform duration-200 ${
            enabled ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}
