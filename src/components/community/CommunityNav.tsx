'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Calendar, Compass, HeartHandshake, MessageSquare, Sparkles, Users } from 'lucide-react'
import { focusRing } from '@/components/ui/styles'

export const communityTabs = [
  { href: '/community', label: 'Overview', icon: Compass, exact: true },
  { href: '/community/members', label: 'Directory', icon: Users, exact: false },
  { href: '/community/forum', label: 'Discussions', icon: MessageSquare, exact: false },
  { href: '/community/events', label: 'Events', icon: Calendar, exact: false },
  { href: '/community/mentorship', label: 'Mentorship', icon: HeartHandshake, exact: false },
  { href: '/community/sponsorships', label: 'Sponsorships', icon: Sparkles, exact: false },
] as const

export function CommunityNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Community sub-navigation"
      className="mb-8 flex snap-x snap-mandatory gap-2 overflow-x-auto border-b border-hairline pb-2"
    >
      {communityTabs.map((tab) => {
        const Icon = tab.icon
        const isActive = tab.exact
          ? pathname === tab.href
          : pathname === tab.href || (pathname ? pathname.startsWith(`${tab.href}/`) : false)

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={[
              'inline-flex min-h-11 items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors shrink-0',
              focusRing,
              isActive
                ? 'bg-ink text-canvas font-semibold'
                : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
            ].join(' ')}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{tab.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
