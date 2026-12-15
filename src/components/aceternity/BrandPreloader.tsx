'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'talora-preloader-seen'
const EASE_OUT = [0.23, 1, 0.32, 1] as const
const MAX_EXIT_MS = 220

const subscribe = () => () => {}
const getSnapshot = () => true
const getServerSnapshot = () => false

function markSeen() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // Ignore storage unavailability in restricted contexts.
  }
}

function hasSeenPreloader(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function prefersReducedMotionQuery(): boolean {
  try {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  } catch {
    return false
  }
}

const DEFAULT_STAGES = [
  'Verifying employer trust registry',
  'Syncing real-time notification stream',
  'Preparing curated opportunities',
] as const

export interface BrandPreloaderProps {
  /** Total duration in milliseconds before the entrance veil completes. */
  durationMs?: number
  /** Ordered verification stage labels rendered in the editorial ledger. */
  stages?: readonly string[]
  /** Override visibility cleanly for isolated previews or replay actions. */
  forceVisible?: boolean
  onComplete?: () => void
}

/**
 * Branded session preloader crafted around Talora's architectural arch emblem,
 * warm editorial parchment/obsidian surfaces, and GPU-composited hairline motion.
 * Runs once per browser session, lifts away cleanly on completion, exits
 * immediately on Skip/Escape, and auto-bypasses under `prefers-reduced-motion`.
 */
export function BrandPreloader({
  durationMs = 420,
  stages = DEFAULT_STAGES,
  forceVisible = false,
  onComplete,
}: BrandPreloaderProps) {
  const isClient = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const motionReduced = Boolean(useReducedMotion())
  const reducedMotion = motionReduced || (isClient && prefersReducedMotionQuery())
  const [phase, setPhase] = useState<'active' | 'exiting' | 'done'>('active')
  const [stageIndex, setStageIndex] = useState(0)
  const completedRef = useRef(false)

  const safeStages = stages.length > 0 ? stages : DEFAULT_STAGES
  const totalStages = safeStages.length

  const shouldRender =
    isClient &&
    phase !== 'done' &&
    (forceVisible || (!reducedMotion && !hasSeenPreloader()))

  const dismissImmediately = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    markSeen()
    setPhase('done')
    onComplete?.()
  }, [onComplete])

  useEffect(() => {
    if (!isClient) return
    if (!forceVisible && (reducedMotion || hasSeenPreloader())) {
      markSeen()
      return
    }

    completedRef.current = false
    const exitMs = reducedMotion
      ? 0
      : Math.min(MAX_EXIT_MS, Math.max(80, Math.floor(durationMs * 0.25)))
    const activeWindow = Math.max(120, durationMs - exitMs)
    const stepDelay = Math.max(90, Math.floor(activeWindow / totalStages))

    const stepTimer =
      totalStages > 1 && !reducedMotion
        ? window.setInterval(() => {
            setStageIndex((prev) => Math.min(prev + 1, totalStages - 1))
          }, stepDelay)
        : null

    const exitTimer =
      exitMs > 0
        ? window.setTimeout(() => {
            setStageIndex(totalStages - 1)
            setPhase('exiting')
          }, Math.max(0, durationMs - exitMs))
        : null

    const doneTimer = window.setTimeout(() => {
      dismissImmediately()
    }, durationMs)

    return () => {
      if (stepTimer !== null) window.clearInterval(stepTimer)
      if (exitTimer !== null) window.clearTimeout(exitTimer)
      window.clearTimeout(doneTimer)
    }
  }, [dismissImmediately, durationMs, forceVisible, isClient, reducedMotion, totalStages])

  useEffect(() => {
    if (!shouldRender) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        dismissImmediately()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dismissImmediately, shouldRender])

  useEffect(() => {
    if (!shouldRender) return
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = prevOverflow
    }
  }, [shouldRender])

  if (!shouldRender) return null

  const effectiveStageIndex =
    reducedMotion && forceVisible
      ? totalStages - 1
      : Math.min(stageIndex, totalStages - 1)
  const progressPercent = Math.min(
    100,
    Math.round(((effectiveStageIndex + 1) / totalStages) * 100),
  )
  const isExiting = phase === 'exiting'

  return (
    <motion.div
      data-testid="brand-preloader"
      data-state={phase}
      role="status"
      aria-live="polite"
      aria-label="Preparing Talora Community"
      initial={false}
      animate={
        isExiting && !reducedMotion
          ? { opacity: 0, transform: 'translateY(-12px) scale(0.985)' }
          : { opacity: 1, transform: 'translateY(0px) scale(1)' }
      }
      transition={
        reducedMotion
          ? { duration: 0 }
          : { duration: MAX_EXIT_MS / 1000, ease: EASE_OUT }
      }
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-canvas px-6"
    >
      {/* Architectural editorial corner registration frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-8"
      >
        <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-hairline" />
        <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-hairline" />
        <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-hairline" />
        <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-hairline" />
      </div>

      <motion.div
        initial={
          reducedMotion
            ? false
            : { opacity: 0.9, transform: 'translateY(6px) scale(0.96)' }
        }
        animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.28, ease: EASE_OUT }}
        className="relative z-10 flex w-full max-w-sm flex-col items-center gap-6 text-center"
      >
        {/* Choreographed Talora architectural arch & amber keystone seal */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-hairline bg-surface-1 shadow-short">
          <svg
            viewBox="0 0 40 40"
            role="img"
            aria-label="Talora emblem"
            fill="none"
            className="h-9 w-9 text-ink"
          >
            <title>Talora emblem</title>
            <motion.path
              d="M7 34V17C7 9.82 12.82 4 20 4s13 5.82 13 13v17"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              initial={reducedMotion ? false : { pathLength: 0.15, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.42, ease: EASE_OUT }
              }
            />
            <motion.path
              d="M13 17h14M20 17v17"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              initial={reducedMotion ? false : { pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.3, delay: 0.08, ease: EASE_OUT }
              }
            />
            <motion.circle
              cx="20"
              cy="4"
              r="3"
              fill="var(--talora-accent)"
              initial={reducedMotion ? false : { opacity: 0.3, transform: 'scale(0.9)' }}
              animate={{ opacity: 1, transform: 'scale(1)' }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.24, delay: 0.16, ease: EASE_OUT }
              }
              style={{ transformOrigin: '20px 4px' }}
            />
          </svg>
        </div>

        <div className="space-y-1.5">
          <p className="font-display text-2xl font-semibold tracking-tight text-ink">
            Talora Community
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
            Verified Hiring · Human Curated
          </p>
        </div>

        {/* Hairline editorial verification cadence */}
        <ul className="w-full divide-y divide-hairline/75 border-y border-hairline bg-surface-1/70 text-left">
          {safeStages.map((stage, index) => {
            const done = isExiting || index < effectiveStageIndex
            const active = !isExiting && index === effectiveStageIndex
            return (
              <li
                key={stage}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs transition-colors duration-150 ${
                  done || active ? 'font-medium text-ink' : 'text-ink-subtle'
                }`}
              >
                {done ? (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-trust"
                    aria-hidden="true"
                  />
                ) : active ? (
                  <span
                    aria-hidden="true"
                    className="relative flex h-4 w-4 shrink-0 items-center justify-center"
                  >
                    <span className="h-2 w-2 rounded-full bg-accent-strong" />
                    {!reducedMotion && (
                      <span className="absolute h-3.5 w-3.5 animate-ping rounded-full bg-accent-strong/30 motion-reduce:hidden" />
                    )}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-4 w-4 shrink-0 items-center justify-center font-mono text-[10px] tabular-nums text-ink-subtle"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                )}
                <span className="truncate">{stage}</span>
              </li>
            )
          })}
        </ul>

        {/* GPU-composited optical hairline progress trace */}
        <div className="w-full space-y-2">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-surface-2">
            <motion.div
              initial={reducedMotion ? false : { transform: 'scaleX(0.12)' }}
              animate={{
                transform: `scaleX(${isExiting ? 1 : progressPercent / 100})`,
              }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.24, ease: EASE_OUT }
              }
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full rounded-full bg-accent-strong"
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] text-ink-muted">
            <span>Initializing workspace</span>
            <span className="tabular-nums">
              {isExiting ? 100 : progressPercent}%
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={dismissImmediately}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hairline bg-surface-1 px-4 text-xs font-medium text-ink-muted transition-colors duration-150 hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <span>Skip intro</span>
          <kbd className="hidden rounded border border-hairline bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle sm:inline-block">
            Esc
          </kbd>
        </button>
      </motion.div>
    </motion.div>
  )
}
