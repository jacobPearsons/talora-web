import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'

export type AlertVariant = 'info' | 'success' | 'warning' | 'error'

interface AlertProps {
  children: ReactNode
  title?: string
  variant?: AlertVariant
  className?: string
}

const variantStyles: Record<AlertVariant, string> = {
  info: 'border-hairline bg-surface-2',
  success: 'border-trust/30 bg-trust/10',
  warning: 'border-warning/30 bg-warning/10',
  error: 'border-error/40 bg-error/10',
}

const iconStyles: Record<AlertVariant, string> = {
  info: 'text-ink-muted',
  success: 'text-trust',
  warning: 'text-warning',
  error: 'text-error',
}

const icons: Record<AlertVariant, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
}

export function Alert({ children, title, variant = 'info', className }: AlertProps) {
  const Icon = icons[variant]

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-lg border p-4 text-sm ${variantStyles[variant]} ${className ?? ''}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconStyles[variant]}`} aria-hidden />
      <div className="min-w-0">
        {title && <p className="font-medium text-ink">{title}</p>}
        <div className={title ? 'mt-1 text-ink-muted' : 'text-ink-muted'}>{children}</div>
      </div>
    </div>
  )
}
