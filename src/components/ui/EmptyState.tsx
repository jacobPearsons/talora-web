import { isValidElement } from 'react'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon?: LucideIcon | ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  compact?: boolean
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  let iconNode: ReactNode = null

  if (icon) {
    if (isValidElement(icon)) {
      iconNode = icon
    } else {
      const Icon = icon as LucideIcon
      iconNode = <Icon aria-hidden="true" className="h-8 w-8" />
    }
  }

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-lg border border-dashed border-hairline bg-surface-1 text-center ${compact ? 'px-4 py-8' : 'px-6 py-12'} ${className ?? ''}`}
    >
      {iconNode && (
        <span className="mb-4 rounded-lg bg-surface-2 p-2.5 text-ink-muted">{iconNode}</span>
      )}
      <h3 className="font-display text-xl text-ink">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-ink-muted">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
