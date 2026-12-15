'use client'

import { useSyncExternalStore } from 'react'

export type DigestCadence = 'daily' | 'weekly' | 'off'

export interface NotificationPreferences {
  inAppToasts: boolean
  soundCues: boolean
  quietHours: boolean
  emailDigest: DigestCadence
}

const STORAGE_KEY = 'talora-notification-preferences'
const PREF_EVENT = 'talora:notification-preferences-change'

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  inAppToasts: true,
  soundCues: false,
  quietHours: false,
  emailDigest: 'weekly',
}

let cachedRaw: string | null = null
let cachedPrefs: NotificationPreferences = DEFAULT_NOTIFICATION_PREFERENCES

function readPreferencesSnapshot(): NotificationPreferences {
  if (typeof window === 'undefined') return DEFAULT_NOTIFICATION_PREFERENCES
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_NOTIFICATION_PREFERENCES
    if (raw === cachedRaw) return cachedPrefs
    const parsed = JSON.parse(raw) as Partial<NotificationPreferences>
    const normalized: NotificationPreferences = {
      inAppToasts: parsed.inAppToasts ?? true,
      soundCues: Boolean(parsed.soundCues),
      quietHours: Boolean(parsed.quietHours),
      emailDigest:
        parsed.emailDigest === 'daily' ||
        parsed.emailDigest === 'weekly' ||
        parsed.emailDigest === 'off'
          ? parsed.emailDigest
          : 'weekly',
    }
    cachedRaw = raw
    cachedPrefs = normalized
    return normalized
  } catch {
    return DEFAULT_NOTIFICATION_PREFERENCES
  }
}

function subscribePreferences(callback: () => void) {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener('storage', callback)
  window.addEventListener(PREF_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(PREF_EVENT, callback)
  }
}

export function updateNotificationPreferences(patch: Partial<NotificationPreferences>) {
  const next: NotificationPreferences = {
    ...readPreferencesSnapshot(),
    ...patch,
  }
  try {
    const serialized = JSON.stringify(next)
    cachedRaw = serialized
    cachedPrefs = next
    window.localStorage.setItem(STORAGE_KEY, serialized)
    window.dispatchEvent(new Event(PREF_EVENT))
  } catch {
    // Ignore storage unavailability.
  }
  return next
}

export function useNotificationPreferences() {
  const prefs = useSyncExternalStore(
    subscribePreferences,
    readPreferencesSnapshot,
    () => DEFAULT_NOTIFICATION_PREFERENCES,
  )

  return {
    preferences: prefs,
    updatePreferences: updateNotificationPreferences,
  }
}
