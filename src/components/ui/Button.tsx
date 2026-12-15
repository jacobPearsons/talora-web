'use client'

import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { focusRing } from './styles'

type Variant = 'primary' | 'secondary' | 'accent' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const variantStyles: Record<Variant, string> = {
  primary: 'bg-ink text-canvas hover:bg-ink/90',
  secondary: 'bg-surface-2 text-ink hover:bg-hairline',
  accent: 'bg-accent-strong text-canvas hover:bg-accent-strong-hover',
  ghost: 'bg-transparent text-ink-muted hover:bg-surface-2 hover:text-ink',
}

const sizeStyles: Record<Size, string> = {
  sm: 'min-h-11 px-3 py-1.5 text-sm',
  md: 'min-h-11 px-4 py-2 text-[15px]',
  lg: 'min-h-12 px-6 py-3 text-base',
}

const baseStyles = `inline-flex items-center justify-center gap-2 rounded-md font-medium transition-[background-color,color,transform] duration-150 ease-standard motion-reduce:transform-none ${focusRing} disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none`

interface ButtonProps extends ComponentPropsWithoutRef<typeof motion.button> {
  variant?: Variant
  size?: Size
  loading?: boolean
  children: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  className,
  type = 'button',
  disabled,
  ...rest
}: ButtonProps) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      whileHover={reducedMotion || loading || disabled ? undefined : { y: -1 }}
      whileTap={reducedMotion || loading ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`${baseStyles} active:scale-[0.98] ${variantStyles[variant]} ${sizeStyles[size]} ${className ?? ''}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </motion.button>
  )
}

interface ButtonLinkProps extends ComponentPropsWithoutRef<typeof Link> {
  variant?: Variant
  size?: Size
  external?: boolean
  children: ReactNode
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  external = false,
  children,
  className,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={`${baseStyles} active:scale-[0.98] ${variantStyles[variant]} ${sizeStyles[size]} ${className ?? ''}`}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      {children}
    </Link>
  )
}
