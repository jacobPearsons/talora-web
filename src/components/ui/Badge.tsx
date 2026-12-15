import type { ReactNode } from 'react'

export type BadgeVariant = 'neutral' | 'accent' | 'trust' | 'warning' | 'error'

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  size?: 'sm' | 'md'
  dot?: boolean
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-2 text-ink-muted',
  accent: 'bg-accent-strong text-canvas',
  trust: 'bg-trust text-canvas',
  warning: 'bg-warning text-canvas',
  error: 'bg-error text-canvas',
}

const sizeStyles: Record<'sm' | 'md', string> = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
}

const dotStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-ink-muted',
  accent: 'bg-canvas',
  trust: 'bg-canvas',
  warning: 'bg-canvas',
  error: 'bg-canvas',
}

export function Badge({
  children,
  variant = 'neutral',
  size = 'md',
  dot = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill font-medium ${variantStyles[variant]} ${sizeStyles[size]} ${className ?? ''}`}
    >
      {dot && (
        <span
          aria-hidden
          className={`h-1.5 w-1.5 rounded-full ${dotStyles[variant]}`}
        />
      )}
      {children}
    </span>
  )
}
