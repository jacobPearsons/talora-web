import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { Card } from '@/components/ui'

export interface StatCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  description?: string
  href?: string
}

export function StatCard({
  label,
  value,
  icon: Icon,
  description,
  href,
}: StatCardProps) {
  const content = (
    <Card className="border-hairline bg-surface-1 p-6 transition-colors group-hover:border-accent-strong/40">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-ink-muted">{label}</span>
        <Icon className="h-5 w-5 text-accent-strong" aria-hidden="true" />
      </div>
      <div className="mt-4">
        <div className="text-3xl font-semibold tracking-tight text-ink">
          {value}
        </div>
        {description ? (
          <p className="mt-1 text-xs text-ink-muted">{description}</p>
        ) : null}
      </div>
    </Card>
  )

  if (href) {
    return (
      <Link
        href={href}
        className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
      >
        {content}
      </Link>
    )
  }

  return content
}
