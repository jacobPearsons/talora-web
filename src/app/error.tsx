'use client'

import { useEffect } from 'react'
import Link from 'next/link'

const primaryButton =
  'inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-6 text-sm font-medium text-canvas transition-colors hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

const secondaryLink =
  'inline-flex min-h-11 items-center justify-center rounded-md border border-hairline px-6 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main
      aria-labelledby="error-title"
      className="flex min-h-screen items-center bg-canvas"
    >
      <div className="mx-auto w-full max-w-reading px-4 py-24 text-center md:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-strong">
          Something went wrong
        </p>
        <h1
          id="error-title"
          className="mt-4 font-display text-4xl leading-tight text-ink md:text-5xl"
        >
          We couldn&apos;t load this page.
        </h1>
        <p role="alert" className="mt-4 text-lg text-ink-muted">
          An unexpected error interrupted the page. You can try again, or head back to
          the home page.
        </p>
        {error.digest ? (
          <p className="mt-2 font-mono text-xs text-ink-muted">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className={primaryButton}>
            Try again
          </button>
          <Link href="/" className={secondaryLink}>
            Back home
          </Link>
        </div>
      </div>
    </main>
  )
}
