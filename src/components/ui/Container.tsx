import type { ReactNode } from 'react'

export type ContainerWidth = 'default' | 'reading' | 'wide'

interface ContainerProps {
  children: ReactNode
  width?: ContainerWidth
  className?: string
}

const widthStyles: Record<ContainerWidth, string> = {
  default: 'max-w-7xl',
  reading: 'max-w-reading',
  wide: 'max-w-wide',
}

export function Container({ children, width = 'default', className }: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full ${widthStyles[width]} px-4 md:px-6 lg:px-8 ${className ?? ''}`}
    >
      {children}
    </div>
  )
}
