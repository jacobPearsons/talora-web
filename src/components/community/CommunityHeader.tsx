'use client'

import { usePathname } from 'next/navigation'

const HUB_ROUTES = new Set([
  '/community',
  '/community/members',
  '/community/forum',
  '/community/events',
  '/community/mentorship',
  '/community/sponsorships',
])

export function CommunityHeader() {
  const pathname = usePathname()
  const isHubRoute = !pathname || HUB_ROUTES.has(pathname)
  const TitleTag = isHubRoute ? 'h1' : 'p'

  return (
    <header className="mb-8">
      <TitleTag className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        Talora Community
      </TitleTag>
      <p className="mt-2 max-w-3xl text-base text-ink-muted md:text-lg">
        Curated discussions, member directory, mentorship, and virtual gatherings for verified talent
      </p>
    </header>
  )
}
