'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Check, Minus } from 'lucide-react'

export interface SkeuomorphicToggleProps {
  id?: string
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  disabled?: boolean
  className?: string
}

/**
 * Ported from Aceternity Laboratory (`skeuomorphic-toggle` / ThreeUI MIT) and
 * adapted with `@talora/tokens` surfaces, 44px touch targets, and WCAG 2.2 AA contrast.
 */
export function SkeuomorphicToggle({
  id,
  checked,
  onChange,
  label,
  disabled = false,
  className = '',
}: SkeuomorphicToggleProps) {
  const reducedMotion = Boolean(useReducedMotion())

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        if (!disabled) onChange(!checked)
      }}
      className={`relative inline-flex min-h-11 w-[68px] shrink-0 items-center rounded-full border p-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-55 ${
        checked
          ? 'border-accent-strong bg-accent-strong shadow-[inset_0_2px_4px_rgba(0,0,0,0.22)]'
          : 'border-hairline bg-surface-2 shadow-[inset_0_2px_4px_rgba(0,0,0,0.12)]'
      } ${className}`}
    >
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ x: checked ? 26 : 0 }}
        whileTap={reducedMotion || disabled ? undefined : { scaleX: 1.1, scaleY: 0.94 }}
        transition={reducedMotion ? { duration: 0 } : { type: 'spring', bounce: 0.16, duration: 0.28 }}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-canvas text-ink shadow-sm ring-1 ring-black/10"
      >
        {checked ? (
          <Check className="h-3.5 w-3.5 text-accent-strong stroke-[2.75]" />
        ) : (
          <Minus className="h-3.5 w-3.5 text-ink-muted stroke-[2.75]" />
        )}
      </motion.span>
    </button>
  )
}
