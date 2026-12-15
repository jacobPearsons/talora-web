'use client'

import { Cookie } from 'lucide-react'
import { useOptionalCookieConsent } from '@/lib/cookie-consent'

export function OpenCookieSettingsButton({
  className = '',
  label = 'Cookie preferences',
}: {
  className?: string
  label?: string
}) {
  const cookieConsent = useOptionalCookieConsent()

  return (
    <button
      type="button"
      onClick={() => cookieConsent?.openPreferences()}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm text-xs font-medium text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1 ${className}`}
    >
      <Cookie className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}
