import Link from 'next/link'
import { WifiOff } from 'lucide-react'
import { Container } from '@/components/ui'

export default function OfflinePage() {
  return (
    <Container width="reading">
      <div className="flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-hairline bg-surface-1 text-accent-strong shadow-xs">
          <WifiOff className="h-8 w-8" aria-hidden="true" />
        </span>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink">
          You&apos;re offline
        </h1>
        <p className="mt-2 max-w-md text-sm text-ink-muted">
          Talora needs a connection to load fresh jobs and updates. Check your network and try
          again.
        </p>

        <Link
          href="/jobs"
          className="mt-8 inline-flex min-h-11 items-center justify-center rounded-md bg-accent-strong px-5 py-2 text-sm font-medium text-canvas transition-colors duration-200 hover:bg-accent-strong-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          Back to jobs
        </Link>
      </div>
    </Container>
  )
}
