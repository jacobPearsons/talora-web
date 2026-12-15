import type { ReactNode } from 'react'
import { interactiveSurface } from './styles'

export type CardVariant = 'default' | 'featured' | 'interactive' | 'flat'
export type CardTone = 'surface-1' | 'surface-2' | 'canvas'
export type CardPadding = 'sm' | 'md' | 'lg'

interface CardProps {
  children: ReactNode
  className?: string
  variant?: CardVariant
  tone?: CardTone
  padding?: CardPadding
  featured?: boolean
}

const variantStyles: Record<CardVariant, string> = {
  default: 'border-hairline bg-surface-1',
  featured: 'border-accent-strong/40 bg-surface-2',
  interactive:
    'border-hairline bg-surface-1 hover:border-accent-strong/50 hover:shadow-short hover:-translate-y-0.5',
  flat: 'border-hairline bg-surface-2',
}

const toneStyles: Record<CardTone, string> = {
  'surface-1': 'bg-surface-1',
  'surface-2': 'bg-surface-2',
  canvas: 'bg-canvas',
}

const paddingStyles: Record<CardPadding, string> = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
}

export function Card({
  children,
  className,
  variant,
  tone,
  padding = 'md',
  featured = false,
}: CardProps) {
  const resolvedVariant = variant ?? (featured ? 'featured' : 'default')

  return (
    <div
      className={`group rounded-lg border ${interactiveSurface} ${variantStyles[resolvedVariant]} ${tone ? toneStyles[tone] : ''} ${paddingStyles[padding]} ${className ?? ''}`}
    >
      {children}
    </div>
  )
}
