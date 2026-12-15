'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { TaloraLogo } from '@/components/brand/TaloraLogo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { Container } from '@/components/ui/Container'
import { useAuth } from '@/lib/auth-provider'

const navLinks = [
  { href: '/jobs', label: 'Jobs' },
  { href: '/blog', label: 'Blog' },
  { href: '/employers', label: 'For Employers' },
  { href: '/about', label: 'About' },
] as const

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader() {
  const pathname = usePathname()
  const { user, loading } = useAuth()
  const reducedMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [menuPath, setMenuPath] = useState(pathname)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const wasOpenRef = useRef(false)

  const accountHref = user ? '/dashboard' : '/login'
  const accountLabel = user ? 'Dashboard' : 'Sign in'

  if (menuPath !== pathname) {
    setMenuPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (open) {
      const firstFocusable = mobileMenuRef.current?.querySelector<HTMLElement>(
        'a[href], button:not([disabled])',
      )
      firstFocusable?.focus()
    } else if (wasOpenRef.current) {
      menuButtonRef.current?.focus()
    }
    wasOpenRef.current = open
  }, [open])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open])

  return (
    <header
      data-material
      className="sticky top-0 z-40 border-b border-hairline bg-canvas/80 backdrop-blur-xl"
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="[&_span]:hidden sm:[&_span]:inline">
            <TaloraLogo />
          </div>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const active = isActive(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={[
                    'relative inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium transition-colors',
                    focusRing,
                    active
                      ? 'text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-pill after:bg-accent-strong'
                      : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
                  ].join(' ')}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-1">
            {user ? <NotificationBell /> : null}
            <ThemeToggle />
            <Link
              href={accountHref}
              aria-busy={loading ? true : undefined}
              className={[
                'inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-ink transition-colors hover:bg-surface-2',
                focusRing,
              ].join(' ')}
            >
              {accountLabel}
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={open}
              aria-controls="site-mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((value) => !value)}
              className={[
                'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink md:hidden',
                focusRing,
              ].join(' ')}
            >
              {open ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {open && (
        <motion.div
          ref={mobileMenuRef}
          id="site-mobile-menu"
          data-material
          initial={reducedMotion ? false : { opacity: 0, height: 0 }}
          animate={reducedMotion ? undefined : { opacity: 1, height: 'auto' }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden border-t border-hairline bg-canvas/95 backdrop-blur-xl md:hidden"
        >
          <nav aria-label="Mobile" className="px-4 py-3">
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const active = isActive(pathname, link.href)
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={[
                        'flex min-h-11 items-center rounded-md px-3 text-base font-medium transition-colors',
                        focusRing,
                        active
                          ? 'bg-surface-2 text-ink'
                          : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
                      ].join(' ')}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </motion.div>
      )}
    </header>
  )
}
