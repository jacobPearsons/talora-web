interface SkipLinkProps {
  targetId?: string
  label?: string
  className?: string
}

const baseStyles =
  'sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-hairline focus:bg-canvas focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink'

export function SkipLink({
  targetId = 'main-content',
  label = 'Skip to content',
  className,
}: SkipLinkProps) {
  return (
    <a href={`#${targetId}`} className={`${baseStyles} ${className ?? ''}`}>
      {label}
    </a>
  )
}
