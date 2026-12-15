import Link from 'next/link'
import { TaloraMark } from './TaloraMark'

interface TaloraLogoProps {
  href?: string
  compact?: boolean
}

export function TaloraLogo({ href = '/', compact = false }: TaloraLogoProps) {
  return (
    <Link
      href={href}
      aria-label="Talora Community home"
      className="inline-flex min-h-11 items-center gap-2 text-ink"
    >
      <TaloraMark title="Talora logo" className="h-8 w-8" />
      {!compact && (
        <span className="font-display text-xl tracking-tight">
          Talora <span className="text-ink-muted">Community</span>
        </span>
      )}
    </Link>
  )
}
