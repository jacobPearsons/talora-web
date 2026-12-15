'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  BarChart3,
  Building2,
  FileCheck2,
  FileText,
  Flag,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  Newspaper,
  ShieldAlert,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Alert, Badge, Button, ButtonLink, Container, Skeleton } from '@/components/ui'
import { TaloraMark } from '@/components/brand/TaloraMark'
import { useAuth } from '@/lib/auth-provider'
import { isStaff, isViewerOnly } from '@/lib/permissions'

interface AdminShellProps {
  children: ReactNode
}

interface NavItem {
  href: string
  label: string
  icon: typeof LayoutDashboard
  exact: boolean
}

const navItems: readonly NavItem[] = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3, exact: false },
  { href: '/admin/inquiries', label: 'Inquiries', icon: Inbox, exact: false },
  { href: '/admin/employers', label: 'Employers', icon: Building2, exact: false },
  { href: '/admin/jobs', label: 'Curated Jobs', icon: FileCheck2, exact: false },
  { href: '/admin/applications', label: 'Applications', icon: FileText, exact: false },
  { href: '/admin/users', label: 'Users & Roles', icon: Users, exact: false },
  { href: '/admin/articles', label: 'Articles', icon: Newspaper, exact: false },
  { href: '/admin/community/moderation', label: 'Moderation', icon: Flag, exact: false },
  { href: '/admin/audit', label: 'Audit Log', icon: ShieldAlert, exact: false },
]

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, loading, logout } = useAuth()

  async function handleSignOut() {
    await logout()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas py-10">
        <Container>
          <div
            role="status"
            aria-busy="true"
            aria-label="Loading staff console"
            className="mb-8 flex items-center justify-between border-b border-hairline pb-6"
          >
            <div className="space-y-2">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-10 w-24" />
          </div>
          <div className="grid gap-6 md:grid-cols-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full md:col-span-3" />
          </div>
        </Container>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-canvas py-16">
        <Container>
          <div className="mx-auto max-w-md rounded-xl border border-hairline bg-surface-1 p-8 text-center shadow-xs">
            <TaloraMark className="mx-auto mb-4 h-10 w-10 text-accent-strong" />
            <h1 className="text-xl font-semibold text-ink">Staff Sign In Required</h1>
            <p className="mt-2 text-sm text-ink-muted">
              You must be signed in with a staff account (Admin, Editor, or Viewer) to
              access the curation console.
            </p>
            <div className="mt-6">
              <ButtonLink
                href={`/login?next=${encodeURIComponent(pathname)}`}
                className="w-full"
              >
                Sign In to Continue
              </ButtonLink>
            </div>
          </div>
        </Container>
      </div>
    )
  }

  if (!isStaff(user.role)) {
    return (
      <div className="min-h-screen bg-canvas py-16">
        <Container>
          <div className="mx-auto max-w-lg rounded-xl border border-hairline bg-surface-1 p-8 shadow-xs">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-error/10 p-2 text-error">
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <h1 className="text-lg font-semibold text-ink">Access Restricted</h1>
                <p className="mt-1 text-sm text-ink-muted">
                  The Talora curation console is restricted to operations staff (Admin,
                  Editor, and Viewer). Your account currently holds the{' '}
                  <span className="font-semibold text-ink">{user.role}</span> role.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink href="/dashboard">Go to Seeker Dashboard</ButtonLink>
                  <Button variant="secondary" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>
    )
  }

  const roleLabel =
    user.role === 'admin'
      ? 'Administrator'
      : user.role === 'editor'
        ? 'Editor'
        : 'Viewer (Read-only)'

  const roleBadgeVariant =
    user.role === 'admin' ? 'accent' : user.role === 'editor' ? 'trust' : 'neutral'

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Header */}
      <header
        data-material
        className="sticky top-0 z-30 border-b border-hairline bg-surface-1/80 backdrop-blur-xl"
      >
        <Container className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="flex min-h-11 items-center gap-2.5 rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              <TaloraMark className="h-7 w-7 text-accent-strong" />
              <div className="flex items-baseline gap-2">
                <span className="font-display text-lg font-bold tracking-tight text-ink">
                  Talora
                </span>
                <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-xs font-medium text-ink-muted">
                  Staff
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/jobs"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-11 items-center rounded-md px-2 text-xs text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong sm:inline-flex"
            >
              Public Site ↗
            </Link>

            <div className="flex items-center gap-2 border-l border-hairline pl-2.5 sm:gap-2.5 sm:pl-4">
              <div className="min-w-0 text-right">
                <p className="max-w-28 truncate text-xs font-medium text-ink sm:max-w-none">
                  {user.name}
                </p>
                <div className="mt-0.5 hidden sm:block">
                  <Badge variant={roleBadgeVariant}>
                    {roleLabel}
                  </Badge>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                aria-label="Sign out of staff console"
                className="min-w-11 text-ink-muted hover:text-ink"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Container>
      </header>

      {/* Main Layout */}
      <Container className="py-6 md:py-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4 md:gap-8">
          {/* Mobile Horizontal / Desktop Sidebar Navigation */}
          <aside className="min-w-0 md:col-span-1">
            <nav
              aria-label="Staff console navigation"
              className="flex snap-x snap-mandatory gap-1.5 overflow-x-auto border-b border-hairline pb-3 md:flex-col md:gap-1 md:overflow-visible md:border-b-0 md:pb-0"
            >
              {navItems.map((item) => {
                const active = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`)
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex min-h-11 shrink-0 snap-start items-center gap-2.5 rounded-lg px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
                      active
                        ? 'bg-surface-2 text-ink md:before:absolute md:before:inset-y-2 md:before:left-0 md:before:w-0.5 md:before:rounded-pill md:before:bg-accent-strong'
                        : 'text-ink-muted hover:bg-surface-1 hover:text-ink'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-accent-strong' : 'text-ink-muted'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </Link>
                )
              })}
            </nav>

            {isViewerOnly(user.role) && (
              <div className="mt-4 hidden rounded-lg border border-hairline bg-surface-2 p-3.5 text-xs text-ink-muted md:mt-8 md:block">
                <div className="flex items-center gap-1.5 font-medium text-ink">
                  <HelpCircle className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
                  <span>Viewer mode</span>
                </div>
                <p className="mt-1">
                  You have read-only privileges. Form submissions, status updates, and deletions
                  are disabled.
                </p>
              </div>
            )}
          </aside>

          {/* Page Content */}
          <main
            id="main-content"
            tabIndex={-1}
            className="min-w-0 scroll-mt-24 outline-none md:col-span-3"
          >
            {isViewerOnly(user.role) && (
              <div className="mb-6">
                <Alert variant="info" title="Read-only Session">
                  You are signed in as a Viewer. You can view all data, but administrative actions
                  such as verifying employers, publishing jobs, and altering roles require Editor
                  or Admin privileges.
                </Alert>
              </div>
            )}
            {children}
          </main>
        </div>
      </Container>
    </div>
  )
}
