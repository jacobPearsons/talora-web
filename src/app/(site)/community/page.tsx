import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowUpRight,
  Calendar,
  HeartHandshake,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { Badge, ButtonLink, Card, Reveal, focusRing } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Community | Talora Community',
  description:
    'Explore the Talora community: member directory, curated discussions, virtual events, mentorship, and sponsorships.',
}

const sections = [
  {
    href: '/community/members',
    title: 'Member directory',
    eyebrow: 'Verified Peers',
    description:
      'Meet the verified engineers, designers, and technical craftspeople behind the network and discover who you can learn from.',
    icon: Users,
  },
  {
    href: '/community/forum',
    title: 'Discussions',
    eyebrow: 'High-Signal Dialogue',
    description:
      'Join curated conversations about architecture, career growth, transparent compensation, and the work that matters to you.',
    icon: MessageSquare,
  },
  {
    href: '/community/events',
    title: 'Events',
    eyebrow: 'Salons & Workshops',
    description:
      'Browse virtual gatherings, masterclasses, and salon-style sessions with the community across global timezones.',
    icon: Calendar,
  },
  {
    href: '/community/mentorship',
    title: 'Mentorship',
    eyebrow: '1-on-1 Pairings',
    description:
      'Request dedicated guidance aligned with your craft goals, or volunteer to mentor rising practitioners.',
    icon: HeartHandshake,
  },
  {
    href: '/community/sponsorships',
    title: 'Sponsorships',
    eyebrow: 'Independent Patronage',
    description:
      'See how community sponsors and verified hiring partners sustain a calmer, human-first ecosystem free from spam.',
    icon: Sparkles,
  },
] as const

const communityPrinciples = [
  {
    label: 'Human-Moderated Spaces',
    detail: 'Every discussion and gathering is stewarded by named editorial staff—zero automated noise.',
  },
  {
    label: 'Reciprocal Peer Trust',
    detail: 'Skill endorsements, mentorship pairings, and project dossiers verified by real community peers.',
  },
  {
    label: 'Privacy & Agency First',
    detail: 'Members choose their own directory visibility and control every public connection.',
  },
] as const

export default function CommunityPage() {
  return (
    <div className="space-y-10">
      {/* Community Sanctuary Manifesto Strip */}
      <Reveal>
        <section
          aria-label="Community principles"
          className="rounded-2xl border border-hairline bg-surface-1 p-6 md:p-8"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <Badge variant="trust" dot>
                Moderated Sanctuary
              </Badge>
              <p className="font-display text-xl font-semibold text-ink md:text-2xl">
                A moderated, signal-first sanctuary built for thoughtful careers and honest craft.
              </p>
              <p className="text-sm leading-relaxed text-ink-muted">
                Whether you are exploring verified peer portfolios, comparing distributed systems
                patterns, or pairing with a principal mentor, every corner of the community honors
                your focus.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <ButtonLink href="/community/members" variant="primary" size="md">
                Browse Directory
              </ButtonLink>
              <ButtonLink href="/community/mentorship" variant="secondary" size="md">
                Find a Mentor
              </ButtonLink>
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t border-hairline pt-6 md:grid-cols-3">
            {communityPrinciples.map((principle) => (
              <div key={principle.label} className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <ShieldCheck className="h-4 w-4 text-trust shrink-0" aria-hidden="true" />
                  <span>{principle.label}</span>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted pl-5.5">
                  {principle.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 5 Community Spaces Grid */}
      <section aria-labelledby="community-sections-heading" className="space-y-6">
        <div className="space-y-1.5">
          <h2 id="community-sections-heading" className="font-display text-2xl font-semibold text-ink">
            Explore the community
          </h2>
          <p className="max-w-3xl text-sm text-ink-muted md:text-base">
            Every space is moderated and open to verified members. Choose where you would like to begin.
          </p>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map(({ href, title, eyebrow, description, icon: Icon }, idx) => (
            <li key={href} className={idx === 4 ? 'sm:col-span-2 lg:col-span-1' : undefined}>
              <Link
                href={href}
                className={`group block h-full rounded-xl ${focusRing}`}
              >
                <Card variant="interactive" padding="md" className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span className="rounded-lg bg-accent/10 p-2.5 text-accent-strong">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-accent-strong">
                      {eyebrow}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-ink">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{description}</p>
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
