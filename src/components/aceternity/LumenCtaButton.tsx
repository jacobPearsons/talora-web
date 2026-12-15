'use client'

import { type ButtonHTMLAttributes, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export interface LumenCtaButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'ghost'
  showRing?: boolean
  size?: 'sm' | 'md'
}

/**
 * Ported from Aceternity Laboratory (`lumen-cta-button` / ThreeUI MIT) and
 * mapped onto `@talora/tokens` obsidian & warm-honey design tokens.
 */
export function LumenCtaButton({
  children,
  variant = 'primary',
  showRing = false,
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...rest
}: LumenCtaButtonProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const paddingClass = size === 'sm' ? 'px-4 py-2 text-xs' : 'px-5 py-2.5 text-sm'

  if (variant === 'ghost') {
    return (
      <motion.button
        type={type}
        disabled={disabled}
        whileHover={reducedMotion || disabled ? undefined : { y: -1 }}
        whileTap={reducedMotion || disabled ? undefined : { scale: 0.98 }}
        transition={{ type: 'spring', bounce: 0.08, duration: 0.22 }}
        className={`relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-hairline bg-surface-2 font-medium text-ink transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 ${paddingClass} ${className}`}
        {...(rest as Record<string, unknown>)}
      >
        {showRing && (
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full border-2 border-accent-strong"
          />
        )}
        <span>{children}</span>
      </motion.button>
    )
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={reducedMotion || disabled ? undefined : { y: -1, scale: 1.01 }}
      whileTap={reducedMotion || disabled ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', bounce: 0.1, duration: 0.24 }}
      className={`group relative inline-flex min-h-11 items-center justify-center overflow-hidden rounded-full bg-accent-strong p-[1.5px] font-semibold text-canvas shadow-sm transition-colors hover:bg-accent-strong-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      <span
        className={`relative inline-flex min-h-[41px] w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-accent-strong shadow-[inset_0_1px_1px_rgba(255,255,255,0.28)] group-hover:bg-accent-strong-hover ${paddingClass}`}
      >
        {!reducedMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 motion-reduce:hidden group-hover:translate-x-full"
          />
        )}
        {showRing && (
          <span
            aria-hidden="true"
            className="relative h-2 w-2 shrink-0 rounded-full border-2 border-canvas opacity-90"
          />
        )}
        <span className="relative inline-flex items-center gap-2">{children}</span>
      </span>
    </motion.button>
  )
}
