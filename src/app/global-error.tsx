'use client'

import { useEffect } from 'react'
import type { CSSProperties } from 'react'
import Link from 'next/link'

const bodyStyle: CSSProperties = {
  margin: 0,
  minHeight: '100vh',
  backgroundColor: 'var(--talora-canvas)',
  color: 'var(--talora-ink)',
  fontFamily: 'var(--font-inter, ui-sans-serif, system-ui, sans-serif)',
}

const primaryButtonStyle: CSSProperties = {
  display: 'inline-flex',
  minHeight: '2.75rem',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '0.375rem',
  border: '1px solid transparent',
  padding: '0.5rem 1.5rem',
  fontSize: '0.875rem',
  fontWeight: 500,
  cursor: 'pointer',
  backgroundColor: 'var(--talora-ink)',
  color: 'var(--talora-canvas)',
}

const secondaryLinkStyle: CSSProperties = {
  display: 'inline-flex',
  minHeight: '2.75rem',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '0.375rem',
  border: '1px solid var(--talora-hairline)',
  padding: '0.5rem 1.5rem',
  fontSize: '0.875rem',
  fontWeight: 500,
  color: 'var(--talora-ink)',
  textDecoration: 'none',
}

const globalStyles = `
  .talora-global-error-button:hover { background-color: var(--talora-ink-muted); }
  .talora-global-error-button:focus-visible,
  .talora-global-error-link:focus-visible {
    outline: 2px solid var(--talora-accent-strong);
    outline-offset: 2px;
  }
  .talora-global-error-link:hover { background-color: var(--talora-surface-2); }
`

export default function GlobalError({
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
    <html lang="en">
      <head>
        <title>Something went wrong · Talora Community</title>
        <style>{globalStyles}</style>
      </head>
      <body style={bodyStyle}>
        <main
          aria-labelledby="global-error-title"
          style={{
            display: 'flex',
            minHeight: '100vh',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '68ch',
              margin: '0 auto',
              padding: '6rem 1rem',
              textAlign: 'center',
            }}
          >
            <p
              style={{
                margin: '0 0 2.5rem',
                fontFamily: 'var(--font-fraunces, Georgia, serif)',
                fontSize: '1.375rem',
                fontWeight: 600,
                letterSpacing: '-0.01em',
                color: 'var(--talora-ink)',
              }}
            >
              Talora
            </p>
            <p
              style={{
                margin: 0,
                fontFamily: 'var(--font-jetbrains, ui-monospace, monospace)',
                fontSize: '0.75rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--talora-accent-strong)',
              }}
            >
              Something went wrong
            </p>
            <h1
              id="global-error-title"
              style={{
                margin: '1rem 0 0',
                fontFamily: 'var(--font-fraunces, Georgia, serif)',
                fontSize: 'clamp(2.25rem, 6vw, 3rem)',
                lineHeight: 1.15,
                color: 'var(--talora-ink)',
              }}
            >
              We couldn&apos;t load Talora.
            </h1>
            <p
              role="alert"
              style={{
                margin: '1rem 0 0',
                fontSize: '1.125rem',
                lineHeight: 1.6,
                color: 'var(--talora-ink-muted)',
              }}
            >
              An unexpected error interrupted the application. You can try again, or
              reload the home page.
            </p>
            {error.digest ? (
              <p
                style={{
                  margin: '0.5rem 0 0',
                  fontFamily: 'var(--font-jetbrains, ui-monospace, monospace)',
                  fontSize: '0.75rem',
                  color: 'var(--talora-ink-subtle)',
                }}
              >
                Reference: {error.digest}
              </p>
            ) : null}
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.75rem',
                marginTop: '2rem',
              }}
            >
              <button
                type="button"
                onClick={reset}
                className="talora-global-error-button"
                style={primaryButtonStyle}
              >
                Try again
              </button>
              <Link
                href="/"
                className="talora-global-error-link"
                style={secondaryLinkStyle}
              >
                Back home
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  )
}
