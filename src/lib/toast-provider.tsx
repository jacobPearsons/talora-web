'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type ReactNode,
} from 'react'
import { focusRing } from '@/components/ui/styles'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastOptions {
  actionLabel?: string
  actionHref?: string
}

interface ToastItem {
  id: number
  type: ToastType
  message: string
  actionLabel?: string
  actionHref?: string
}

interface ToastContextValue {
  showToast: (type: ToastType, message: string, options?: ToastOptions) => void
}

const subscribeHydrated = () => () => {}
const getClientHydrated = () => true
const getServerHydrated = () => false

const MAX_TOASTS = 4
const AUTO_DISMISS_MS = 4000

const ToastContext = createContext<ToastContextValue | null>(null)

const icons: Record<ToastType, ReactNode> = {
  success: <CheckCircle2 className="h-5 w-5 text-trust" aria-hidden="true" />,
  error: <XCircle className="h-5 w-5 text-error" aria-hidden="true" />,
  info: <Info className="h-5 w-5 text-accent-strong" aria-hidden="true" />,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())
  const paused = useRef(new Set<number>())

  const clearTimer = useCallback((id: number) => {
    const timer = timers.current.get(id)
    if (timer !== undefined) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const dismiss = useCallback(
    (id: number) => {
      clearTimer(id)
      paused.current.delete(id)
      setToasts((items) => items.filter((item) => item.id !== id))
    },
    [clearTimer],
  )

  const startTimer = useCallback(
    (toast: ToastItem) => {
      clearTimer(toast.id)
      // Errors stay available until the user dismisses them.
      if (toast.type === 'error') return
      const timer = setTimeout(() => dismiss(toast.id), AUTO_DISMISS_MS)
      timers.current.set(toast.id, timer)
    },
    [clearTimer, dismiss],
  )

  const pauseToast = useCallback(
    (id: number) => {
      if (paused.current.has(id)) return
      paused.current.add(id)
      clearTimer(id)
    },
    [clearTimer],
  )

  const resumeToast = useCallback(
    (toast: ToastItem) => {
      if (!paused.current.delete(toast.id)) return
      startTimer(toast)
    },
    [startTimer],
  )

  const hydrated = useSyncExternalStore(subscribeHydrated, getClientHydrated, getServerHydrated)
  const motionReduce = useReducedMotion()
  const reducedMotion = !hydrated || Boolean(motionReduce)

  const showToast = useCallback(
    (type: ToastType, message: string, options?: ToastOptions) => {
      const id = nextId.current
      nextId.current += 1

      const toast: ToastItem = {
        id,
        type,
        message,
        actionLabel: options?.actionLabel,
        actionHref: options?.actionHref,
      }
      setToasts((items) => [...items, toast].slice(-MAX_TOASTS))
      startTimer(toast)
    },
    [startTimer],
  )

  useEffect(() => {
    const active = new Set(toasts.map((toast) => toast.id))
    for (const [id, timer] of timers.current) {
      if (!active.has(id)) {
        clearTimeout(timer)
        timers.current.delete(id)
      }
    }
    for (const id of paused.current) {
      if (!active.has(id)) paused.current.delete(id)
    }
  }, [toasts])

  useEffect(() => {
    const pending = timers.current
    const pausedIds = paused.current
    return () => {
      for (const timer of pending.values()) clearTimeout(timer)
      pending.clear()
      pausedIds.clear()
    }
  }, [])

  const handleBlur = useCallback(
    (event: FocusEvent<HTMLDivElement>, toast: ToastItem) => {
      const nextTarget = event.relatedTarget as Node | null
      if (!event.currentTarget.contains(nextTarget)) resumeToast(toast)
    },
    [resumeToast],
  )

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        aria-label="Notifications"
        className="sr-only"
      >
        {toasts.map((toast) => (
          <p key={toast.id}>{toast.message}</p>
        ))}
      </div>
      <div className="fixed top-20 right-4 left-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-full sm:max-w-sm">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={reducedMotion ? false : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={
              reducedMotion ? { duration: 0 } : { type: 'spring', bounce: 0.14, duration: 0.28 }
            }
            className="relative flex items-start gap-2 overflow-hidden rounded-xl border border-hairline bg-surface-1/95 p-3 text-ink shadow-lg backdrop-blur-md"
            onMouseEnter={() => pauseToast(toast.id)}
            onMouseLeave={() => resumeToast(toast)}
            onFocusCapture={() => pauseToast(toast.id)}
            onBlurCapture={(event) => handleBlur(event, toast)}
          >
            <span className="mt-2.5 shrink-0">{icons[toast.type]}</span>
            <div className="min-w-0 flex-1 py-2">
              <p className="text-sm leading-snug text-ink">{toast.message}</p>
              {toast.actionLabel && toast.actionHref ? (
                <Link
                  href={toast.actionHref}
                  onClick={() => dismiss(toast.id)}
                  className={`mt-1 inline-flex min-h-11 items-center text-xs font-semibold text-accent-strong hover:underline ${focusRing}`}
                >
                  {toast.actionLabel}
                </Link>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label={`Dismiss notification: ${toast.message}`}
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-2 hover:text-ink ${focusRing}`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            {toast.type !== 'error' && !reducedMotion ? (
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: AUTO_DISMISS_MS / 1000, ease: 'linear' }}
                style={{ transformOrigin: 'left center' }}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-accent-strong/70"
              />
            ) : null}
          </motion.div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}
