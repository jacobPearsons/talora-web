'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Bell,
  Bookmark,
  FileText,
  HeartHandshake,
  Inbox,
  LayoutDashboard,
  LogOut,
  User,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge, Button, ButtonLink, Container, Skeleton } from '@/components/ui'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { useAuth } from '@/lib/auth-provider'

interface DashboardShellProps {
  children: ReactNode
}

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/applications', label: 'Applications', icon: FileText, exact: false },
  { href: '/dashboard/saved-jobs', label: 'Saved Jobs', icon: Bookmark, exact: false },
  { href: '/dashboard/alerts', label: 'Job Alerts', icon: Bell, exact: false },
  { href: '/dashboard/notifications', label: 'Notifications', icon: Inbox, exact: false },
  { href: '/dashboard/mentorship', label: 'Mentorship', icon: HeartHandshake, exact: false },
  { href: '/dashboard/profile', label: 'Profile', icon: User, exact: false },
] as const

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, loading, logout } = useAuth()

  async function handleSignOut() {
    await logout()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="py-10 md:py-16">
        <Container>
          <div
            role="status"
            aria-busy="true"
            aria-label="Loading dashboard"
            className="mb-8 flex items-center justify-between border-b border-hairline pb-6"
          >
            <div className="space-y-2">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-10 w-24" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </Container>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="py-16">
        <Container>
          <div className="mx-auto max-w-md rounded-2xl border border-hairline bg-surface-1 p-8 text-center">
            <h1 className="text-xl font-semibold text-ink">Sign in to view your dashboard</h1>
            <p className="mt-2 text-sm text-ink-muted">
              You must be signed in as a job seeker to access your dashboard, saved jobs, and
              applications.
            </p>
            <div className="mt-6">
              <ButtonLink href="/login?next=/dashboard" size="lg">
                Sign in
              </ButtonLink>
            </div>
          </div>
        </Container>
      </div>
    )
  }

  return (
    <div className="py-8 md:py-12">
      <Container>
        {/* User profile header banner */}
        <div className="mb-8 flex flex-col gap-4 border-b border-hairline pb-6 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-strong text-lg font-bold text-canvas shadow-xs sm:h-14 sm:w-14 sm:text-xl">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                  {user.name}
                </h1>
                <Badge variant="neutral">Seeker</Badge>
              </div>
              <p className="truncate text-sm text-ink-muted">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <NotificationBell />
            <ButtonLink href="/jobs" variant="secondary">
              Browse jobs
            </ButtonLink>
            <Button
              variant="secondary"
              size="md"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 text-sm"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </Button>
          </div>
        </div>

        {/* Subnavigation bar */}
        <nav
          aria-label="Dashboard sub-navigation"
          className="mb-8 flex snap-x snap-mandatory gap-2 overflow-x-auto border-b border-hairline pb-2"
        >
          {navItems.map((item) => {
            const Icon = item.icon
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
                  active
                    ? 'bg-surface-2 font-semibold text-ink before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-pill before:bg-accent-strong'
                    : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Dashboard content */}
        <main id="main-content" tabIndex={-1} className="scroll-mt-24 outline-none">
          {children}
        </main>
      </Container>
    </div>
  )
}
