'use client'

import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'
import { Button, Container, Section } from '@/components/ui'

interface JobsErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function JobsError({ reset }: JobsErrorProps) {
  return (
    <Section className="pt-20 md:pt-28">
      <Container>
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-lg border border-hairline bg-surface-1 px-6 py-12 text-center">
          <AlertTriangle aria-hidden="true" className="h-8 w-8 text-warning" />
          <h1 className="mt-4 font-display text-3xl text-ink">
            We couldn&apos;t load the job board
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Something went wrong while fetching open roles. This is usually
            temporary — try again, or browse the full board.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button onClick={reset}>Try again</Button>
            <Link
              href="/jobs"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-ink-subtle px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              Browse all jobs
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  )
}
