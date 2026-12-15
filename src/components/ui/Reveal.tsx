'use client'

import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion'
import { useSyncExternalStore, type ReactNode } from 'react'

export type RevealVariant = 'up' | 'scale' | 'fade'

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  variant?: RevealVariant
}

const EASE_EMPHASIZED = [0.22, 1, 0.36, 1] as const

const variantInitial: Record<RevealVariant, { opacity: number; y?: number; scale?: number }> = {
  up: { opacity: 0, y: 16 },
  scale: { opacity: 0, y: 10, scale: 0.98 },
  fade: { opacity: 0 },
}

const subscribeNoop = () => () => {}

function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )
}

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

export function Reveal({ children, className, delay = 0, variant = 'up' }: RevealProps) {
  const hydrated = useHydrated()
  const reducedMotion = useReducedMotion()
  const shouldReduce = hydrated && Boolean(reducedMotion)

  return (
    <motion.div
      className={className}
      initial={variantInitial[variant]}
      animate={shouldReduce ? { opacity: 1, y: 0, scale: 1 } : undefined}
      whileInView={shouldReduce ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-64px' }}
      transition={
        shouldReduce
          ? { duration: 0 }
          : { duration: 0.45, delay, ease: EASE_EMPHASIZED }
      }
    >
      {children}
    </motion.div>
  )
}

interface MotionStaggerProps {
  children: ReactNode
  className?: string
  delayChildren?: number
  staggerChildren?: number
}

export function MotionStagger({
  children,
  className,
  delayChildren = 0.04,
  staggerChildren = 0.06,
}: MotionStaggerProps) {
  const hydrated = useHydrated()
  const reducedMotion = useReducedMotion()
  const shouldReduce = hydrated && Boolean(reducedMotion)

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate={shouldReduce ? 'visible' : undefined}
      whileInView={shouldReduce ? undefined : 'visible'}
      viewport={{ once: true, margin: '-64px' }}
      variants={{
        hidden: {},
        visible: {
          transition: shouldReduce
            ? { duration: 0 }
            : { delayChildren, staggerChildren },
        },
      }}
    >
      {children}
    </motion.div>
  )
}

interface MotionItemProps {
  children: ReactNode
  className?: string
}

export function MotionItem({ children, className }: MotionItemProps) {
  const hydrated = useHydrated()
  const reducedMotion = useReducedMotion()
  const shouldReduce = hydrated && Boolean(reducedMotion)

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: shouldReduce
            ? { duration: 0 }
            : { duration: 0.42, ease: EASE_EMPHASIZED },
        },
      }}
    >
      {children}
    </motion.div>
  )
}

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-accent-strong"
      style={{ scaleX }}
    />
  )
}

export function ScrollProgress() {
  const hydrated = useHydrated()
  const reducedMotion = useReducedMotion()

  if (!hydrated || reducedMotion) {
    return null
  }

  return <ScrollProgressBar />
}
