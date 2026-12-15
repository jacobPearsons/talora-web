'use client'

import { useId } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useFocusTrap } from './use-focus-trap'

export type DialogSize = 'sm' | 'md' | 'lg'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  size?: DialogSize
  className?: string
  /** Set false when a nested dialog owns focus, so this dialog leaves the a11y tree. */
  active?: boolean
}

const sizeStyles: Record<DialogSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  className,
  active = true,
}: DialogProps) {
  const reducedMotion = useReducedMotion()
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useFocusTrap(open && active, onClose)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-scrim p-0 backdrop-blur-xs sm:items-center sm:p-4"
          aria-hidden={active ? undefined : true}
          inert={active ? undefined : true}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            data-material
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', bounce: 0, duration: 0.32 }
            }
            className={`relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-2xl border border-hairline bg-surface-1 shadow-overlay sm:rounded-2xl ${sizeStyles[size]} ${className ?? ''}`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-5">
              <div className="min-w-0">
                <h2 id={titleId} className="font-display text-xl tracking-tight text-ink">
                  {title}
                </h2>
                {description && (
                  <p id={descriptionId} className="mt-1 text-sm text-ink-muted">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>

            {footer && (
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-hairline bg-surface-2/60 px-6 py-4">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
