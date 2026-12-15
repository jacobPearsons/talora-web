'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

interface ShareProps {
  title: string
  url: string
}

export function ArticleShareButtons({ url }: ShareProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Share:</span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? 'Article link copied' : 'Copy article link'}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-trust" aria-hidden="true" />
            <span>Copied!</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            <span>Copy link</span>
          </>
        )}
      </button>
    </div>
  )
}
