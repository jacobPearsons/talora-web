import type { ReactNode } from 'react'

export type SectionSpacing = 'compact' | 'default' | 'feature'

interface SectionProps {
  children: ReactNode
  className?: string
  as?: 'section' | 'div'
  spacing?: SectionSpacing
  id?: string
}

const spacingStyles: Record<SectionSpacing, string> = {
  compact: 'py-10 md:py-14',
  default: 'py-16 md:py-24',
  feature: 'py-20 md:py-28',
}

export function Section({
  children,
  className,
  as: Tag = 'section',
  spacing = 'default',
  id,
}: SectionProps) {
  return (
    <Tag id={id} className={`${spacingStyles[spacing]} ${className ?? ''}`}>{children}</Tag>
  )
}
