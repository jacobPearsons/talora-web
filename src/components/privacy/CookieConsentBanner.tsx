'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react'
import { LumenCtaButton, SkeuomorphicToggle } from '@/components/aceternity'
import { useCookieConsent } from '@/lib/cookie-consent'

export function CookieConsentBanner() {
  const {
    consent,
    bannerVisible,
    preferencesOpen,
    setPreferencesOpen,
    acceptAll,
    acceptEssentialOnly,
    savePreferences,
    dismissBanner,
  } = useCookieConsent()
  const reducedMotion = Boolean(useReducedMotion())

  const [draft, setDraft] = useState({
    preferences: consent.preferences,
    analytics: consent.analytics,
    notifications: consent.notifications,
  })
  const [prevOpen, setPrevOpen] = useState(preferencesOpen)

  if (preferencesOpen && !prevOpen) {
    setPrevOpen(true)
    setDraft({
      preferences: consent.preferences,
      analytics: consent.analytics,
      notifications: consent.notifications,
    })
  } else if (!preferencesOpen && prevOpen) {
    setPrevOpen(false)
  }

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.style.scrollPaddingBottom = bannerVisible ? '14rem' : ''
    return () => {
      document.documentElement.style.scrollPaddingBottom = ''
    }
  }, [bannerVisible])

  if (!bannerVisible) return null

  return (
    <motion.aside
      role="dialog"
      aria-modal="false"
      aria-label="Cookie policy and privacy preferences"
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reducedMotion ? { duration: 0 } : { type: 'spring', bounce: 0.08, duration: 0.3 }
      }
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-4xl rounded-2xl border border-hairline bg-surface-1/95 p-4 text-ink shadow-xl backdrop-blur-xl sm:inset-x-6 sm:bottom-5 sm:p-5"
    >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface-2 text-accent-strong"
              >
                <Cookie className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-ink sm:text-base">
                    Privacy &amp; Cookie Policy
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-trust/30 bg-trust/10 px-2 py-0.5 text-[11px] font-medium text-trust">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    Zero Third-Party Trackers
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
                  We use strictly necessary <code className="font-mono text-ink">httpOnly</code>{' '}
                  cookies for authentication and security. Enable optional categories only if you
                  want saved UI defaults, telemetry diagnostics, or alert personalization.{' '}
                  <Link
                    href="/privacy#cookies"
                    className="inline-flex min-h-11 items-center font-medium text-accent-strong underline underline-offset-4 hover:text-accent-strong-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                  >
                    Read cookie policy
                  </Link>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Close cookie policy dialog"
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {preferencesOpen && (
            <div className="mt-4 grid gap-3 border-t border-hairline pt-4 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface-2/60 p-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">Strictly Necessary</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    Auth sessions, CSRF &amp; routing guard. Always active.
                  </p>
                </div>
                <SkeuomorphicToggle
                  checked={true}
                  disabled
                  onChange={() => {}}
                  label="Strictly necessary cookies always active"
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface-2/60 p-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">Appearance &amp; Filters</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    Remembers theme polarity &amp; job board filter defaults.
                  </p>
                </div>
                <SkeuomorphicToggle
                  checked={draft.preferences}
                  onChange={(next) => setDraft((prev) => ({ ...prev, preferences: next }))}
                  label="Appearance and preference cookies"
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface-2/60 p-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">Product Diagnostics</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    First-party reliability and latency vitals only.
                  </p>
                </div>
                <SkeuomorphicToggle
                  checked={draft.analytics}
                  onChange={(next) => setDraft((prev) => ({ ...prev, analytics: next }))}
                  label="First-party product diagnostics"
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface-2/60 p-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">Alert Personalization</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    Remembers quiet hours and smart alert notification cues.
                  </p>
                </div>
                <SkeuomorphicToggle
                  checked={draft.notifications}
                  onChange={(next) => setDraft((prev) => ({ ...prev, notifications: next }))}
                  label="Alert and notification personalization"
                />
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setPreferencesOpen(!preferencesOpen)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-hairline bg-surface-2 px-4 text-xs font-medium text-ink transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              {preferencesOpen ? 'Hide options' : 'Customize cookies'}
            </button>

            <button
              type="button"
              onClick={acceptEssentialOnly}
              className="inline-flex min-h-11 items-center rounded-full border border-hairline bg-canvas px-4 text-xs font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              Essential only
            </button>

            {preferencesOpen && (
              <LumenCtaButton
                variant="ghost"
                size="sm"
                onClick={() => savePreferences(draft)}
              >
                Save preferences
              </LumenCtaButton>
            )}

            <LumenCtaButton
              variant="primary"
              size="sm"
              showRing
              onClick={acceptAll}
            >
              Accept all
            </LumenCtaButton>
          </div>
        </motion.aside>
  )
}
