'use client'

import { useId } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useFocusTrap } from './use-focus-trap'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  side?: 'right' | 'left'
  width?: string
  className?: string
  /** Set false when a nested dialog owns focus, so this drawer leaves the a11y tree. */
  active?: boolean
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  side = 'right',
  width = 'max-w-2xl',
  className,
  active = true,
}: DrawerProps) {
  const reducedMotion = useReducedMotion()
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useFocusTrap(open && active, onClose)
  const hiddenX = side === 'right' ? '100%' : '-100%'

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs"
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
            initial={reducedMotion ? { opacity: 0 } : { x: hiddenX }}
            animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { x: hiddenX }}
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', bounce: 0, duration: 0.34 }
            }
            className={`fixed inset-y-0 ${side === 'right' ? 'right-0' : 'left-0'} flex w-full flex-col border-hairline bg-surface-1 shadow-overlay ${side === 'right' ? 'border-l' : 'border-r'} ${width} ${className ?? ''}`}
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
                aria-label="Close panel"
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
