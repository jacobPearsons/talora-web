'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'

export interface CookieConsentState {
  version: number
  necessary: true
  preferences: boolean
  analytics: boolean
  notifications: boolean
  decided: boolean
  updatedAt: string | null
}

export interface CookieConsentUpdate {
  preferences: boolean
  analytics: boolean
  notifications: boolean
}

const STORAGE_KEY = 'talora-cookie-consent'
const COOKIE_NAME = 'talora_consent'
const CONSENT_EVENT = 'talora:cookie-consent-change'

const DEFAULT_CONSENT: CookieConsentState = {
  version: 1,
  necessary: true,
  preferences: false,
  analytics: false,
  notifications: false,
  decided: false,
  updatedAt: null,
}

let cachedRaw: string | null = null
let cachedParsed: CookieConsentState = DEFAULT_CONSENT

function parseConsent(raw: string | null): CookieConsentState {
  if (!raw) return DEFAULT_CONSENT
  if (raw === cachedRaw) return cachedParsed

  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>
    const normalized: CookieConsentState = {
      version: 1,
      necessary: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      notifications: Boolean(parsed.notifications),
      decided: Boolean(parsed.decided),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    }
    cachedRaw = raw
    cachedParsed = normalized
    return normalized
  } catch {
    return DEFAULT_CONSENT
  }
}

function readConsentSnapshot(): CookieConsentState {
  if (typeof window === 'undefined') return DEFAULT_CONSENT
  try {
    return parseConsent(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return DEFAULT_CONSENT
  }
}

function subscribeConsent(callback: () => void) {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener('storage', callback)
  window.addEventListener(CONSENT_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(CONSENT_EVENT, callback)
  }
}

const subscribeMounted = () => () => {}
const getClientMounted = () => true
const getServerMounted = () => false

function persistConsent(next: CookieConsentState) {
  try {
    const serialized = JSON.stringify(next)
    cachedRaw = serialized
    cachedParsed = next
    window.localStorage.setItem(STORAGE_KEY, serialized)
    const encoded = `v1:p=${next.preferences ? 1 : 0},a=${next.analytics ? 1 : 0},n=${next.notifications ? 1 : 0}`
    const secure = window.location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `${COOKIE_NAME}=${encoded}; Path=/; SameSite=Lax; Max-Age=15552000${secure}`
    window.dispatchEvent(new Event(CONSENT_EVENT))
  } catch {
    // Graceful no-op when storage is blocked.
  }
}

interface CookieConsentContextValue {
  consent: CookieConsentState
  isClient: boolean
  bannerVisible: boolean
  preferencesOpen: boolean
  setPreferencesOpen: (open: boolean) => void
  openPreferences: () => void
  acceptAll: () => void
  acceptEssentialOnly: () => void
  savePreferences: (update: CookieConsentUpdate) => void
  dismissBanner: () => void
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null)

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const isClient = useSyncExternalStore(subscribeMounted, getClientMounted, getServerMounted)
  const consent = useSyncExternalStore(
    subscribeConsent,
    readConsentSnapshot,
    () => DEFAULT_CONSENT,
  )
  const [manualOpen, setManualOpen] = useState(false)
  const [preferencesOpen, setPreferencesOpen] = useState(false)

  const bannerVisible = isClient && (!consent.decided || manualOpen)

  const acceptAll = useCallback(() => {
    persistConsent({
      version: 1,
      necessary: true,
      preferences: true,
      analytics: true,
      notifications: true,
      decided: true,
      updatedAt: new Date().toISOString(),
    })
    setManualOpen(false)
    setPreferencesOpen(false)
  }, [])

  const acceptEssentialOnly = useCallback(() => {
    persistConsent({
      version: 1,
      necessary: true,
      preferences: false,
      analytics: false,
      notifications: false,
      decided: true,
      updatedAt: new Date().toISOString(),
    })
    setManualOpen(false)
    setPreferencesOpen(false)
  }, [])

  const savePreferences = useCallback((update: CookieConsentUpdate) => {
    persistConsent({
      version: 1,
      necessary: true,
      preferences: update.preferences,
      analytics: update.analytics,
      notifications: update.notifications,
      decided: true,
      updatedAt: new Date().toISOString(),
    })
    setManualOpen(false)
    setPreferencesOpen(false)
  }, [])

  const openPreferences = useCallback(() => {
    setManualOpen(true)
    setPreferencesOpen(true)
  }, [])

  const dismissBanner = useCallback(() => {
    if (!consent.decided) {
      acceptEssentialOnly()
      return
    }
    setManualOpen(false)
    setPreferencesOpen(false)
  }, [acceptEssentialOnly, consent.decided])

  const value = useMemo<CookieConsentContextValue>(
    () => ({
      consent,
      isClient,
      bannerVisible,
      preferencesOpen,
      setPreferencesOpen,
      openPreferences,
      acceptAll,
      acceptEssentialOnly,
      savePreferences,
      dismissBanner,
    }),
    [
      acceptAll,
      acceptEssentialOnly,
      bannerVisible,
      consent,
      dismissBanner,
      isClient,
      openPreferences,
      preferencesOpen,
      savePreferences,
    ],
  )

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
    </CookieConsentContext.Provider>
  )
}

export function useCookieConsent(): CookieConsentContextValue {
  const value = useContext(CookieConsentContext)
  if (!value) {
    throw new Error('useCookieConsent must be used within CookieConsentProvider')
  }
  return value
}

export function useOptionalCookieConsent(): CookieConsentContextValue | null {
  return useContext(CookieConsentContext)
}
