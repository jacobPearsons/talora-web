'use client'

import { AlertTriangle } from 'lucide-react'
import { Button, ButtonLink, Container, Section } from '@/components/ui'

interface SiteErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function SiteError({ reset }: SiteErrorProps) {
  return (
    <Section className="pt-20 md:pt-28">
      <Container>
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-lg border border-hairline bg-surface-1 px-6 py-12 text-center">
          <AlertTriangle aria-hidden="true" className="h-8 w-8 text-warning" />
          <h1 className="mt-4 font-display text-3xl text-ink">
            We couldn&apos;t load this page
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Something interrupted the page. Try again, or return home to keep exploring
            Talora.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button onClick={reset}>Try again</Button>
            <ButtonLink href="/" variant="secondary">
              Back home
            </ButtonLink>
          </div>
        </div>
      </Container>
    </Section>
  )
}
