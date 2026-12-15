import type { SVGProps } from 'react'

interface TaloraMarkProps extends SVGProps<SVGSVGElement> {
  title?: string
}

export function TaloraMark({ title = 'Talora', ...props }: TaloraMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      role="img"
      aria-label={title}
      fill="none"
      {...props}
    >
      <title>{title}</title>
      <path
        d="M7 34V17C7 9.82 12.82 4 20 4s13 5.82 13 13v17"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M13 17h14M20 17v17"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="20" cy="4" r="3" fill="var(--talora-accent)" />
    </svg>
  )
}
