'use client'

import { useId } from 'react'

export function WatermarkOverlay() {
  const patternId = useId()
  const maskId = useId()

  return (
    <div
      aria-hidden="true"
      data-testid="watermark-overlay"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <svg
        className="h-full w-full text-ink opacity-[0.032] dark:opacity-[0.05]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={patternId}
            width="160"
            height="160"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-12)"
          >
            <g transform="translate(60, 60)">
              <path
                d="M7 34V17C7 9.82 12.82 4 20 4s13 5.82 13 13v17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M13 17h14M20 17v17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="20" cy="4" r="2.2" fill="var(--talora-accent)" />
            </g>
          </pattern>
          <radialGradient id={maskId} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="white" stopOpacity="0.9" />
            <stop offset="70%" stopColor="white" stopOpacity="0.45" />
            <stop offset="100%" stopColor="white" stopOpacity="0.1" />
          </radialGradient>
          <mask id={`${maskId}-mask`}>
            <rect width="100%" height="100%" fill={`url(#${maskId})`} />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`url(#${patternId})`}
          mask={`url(#${maskId}-mask)`}
        />
      </svg>
    </div>
  )
}
