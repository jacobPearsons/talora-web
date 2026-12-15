import type { Metadata } from 'next'
import Link from 'next/link'
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  Globe2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Video,
} from 'lucide-react'
import { Badge, Card, Container, MotionItem, MotionStagger, Reveal, Section } from '@/components/ui'
import { eyebrow, focusRing } from '@/components/ui/styles'

export const metadata: Metadata = {
  title: 'About | Talora Community',
  description:
    'Curated work. Real people. Learn why Talora personally verifies every employer and enforces the 4-point standard.',
}

const primaryCta =
  `inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-6 py-3 text-base font-medium text-canvas transition-colors hover:bg-ink/90 ${focusRing}`

const secondaryCta =
  `inline-flex min-h-11 items-center justify-center rounded-md border border-ink-subtle px-6 py-3 text-base font-medium text-ink transition-colors hover:bg-surface-2 ${focusRing}`

const pillars = [
  {
    icon: ShieldCheck,
    title: 'Verified employers',
    description:
      'We do not allow automated scraper imports or anonymous job postings. Every company is verified through our 4-point editorial audit before any opening is listed.',
  },
  {
    icon: Sparkles,
    title: 'Intentional curation',
    description:
      'We curate a select collection of openings where teams have active hiring budgets, clear job definitions, and an established commitment to responsive candidate communication.',
  },
  {
    icon: Clock,
    title: 'Responsive communication',
    description:
      'Direct dialogue with real hiring teams under a strict 24–48 hour response SLA, putting an end to opaque applicant tracking resume black holes.',
  },
  {
    icon: UserCheck,
    title: 'Human-first community',
    description:
      'Hiring is fundamentally a relationship between people. We reject artificial keyword-filtering walls and encourage direct, thoughtful introductions between seekers and hiring leaders.',
  },
]

const verificationCheckpoints = [
  {
    step: '01',
    icon: FileCheck2,
    title: 'Corporate registration & standing',
    description:
      'We verify official business registration filings, company jurisdiction, and legal good standing to guarantee corporate legitimacy.',
  },
  {
    step: '02',
    icon: Globe2,
    title: 'Authenticated domain & lead identity',
    description:
      'We validate official domain ownership, enforce DKIM/SPF authenticated corporate email, and confirm hiring manager identity.',
  },
  {
    step: '03',
    icon: Sparkles,
    title: 'Approved budget & compensation bands',
    description:
      'We require upfront, verified salary ranges backed by approved hiring budgets before any role can be composed or published.',
  },
  {
    step: '04',
    icon: Video,
    title: '1-on-1 editorial onboarding interview',
    description:
      'Our team conducts a direct onboarding session with the hiring manager to align on candidate response SLAs, craft values, and role scope.',
  },
]

const values = [
  {
    title: 'Transparent compensation',
    description:
      'Every role published on Talora includes upfront compensation ranges so you can make informed decisions before investing your time.',
  },
  {
    title: 'Zero ghost jobs',
    description:
      'If an opening is on Talora, the employer is actively interviewing. When a role is filled or paused, it is promptly removed.',
  },
  {
    title: 'Guaranteed candidate feedback',
    description:
      'Employers commit to responsive communication and timely status updates within 24 to 48 hours—no resume black holes.',
  },
  {
    title: 'Seeker privacy & agency',
    description:
      'Your profile data and resume belong to you. We never sell your personal information or broadcast your profile without your express action.',
  },
]

export default function AboutPage() {
  return (
    <div className="py-12 md:py-20">
      <Container>
        <header className="mx-auto max-w-3xl text-center">
          <Reveal delay={0}>
            <p className={eyebrow}>Our Purpose</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
              A quieter, higher-trust way to find meaningful work.
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 text-lg text-ink-muted leading-relaxed">
              The modern job search is overrun with automated scrapers, duplicate listings, and
              opaque applicant tracking systems. Talora was created to return dignity, clarity,
              and human connection to the hiring process.
            </p>
          </Reveal>
        </header>

        {/* 4 Core Pillars */}
        <Section className="mt-16">
          <MotionStagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon
              return (
                <MotionItem key={pillar.title}>
                  <Card variant="interactive" className="h-full p-6 md:p-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface-2 text-accent-strong">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h2 className="mt-6 text-xl font-semibold text-ink">{pillar.title}</h2>
                    <p className="mt-3 text-sm text-ink-muted leading-relaxed">{pillar.description}</p>
                  </Card>
                </MotionItem>
              )
            })}
          </MotionStagger>
        </Section>

        {/* 4-Point Employer Verification Standard */}
        <Section id="verification-standards" className="mt-20 scroll-mt-24">
          <Reveal variant="scale">
            <div className="rounded-2xl border border-hairline bg-surface-2 p-8 md:p-12">
              <div className="mx-auto max-w-2xl text-center">
                <Badge variant="accent" className="mb-3">
                  Editorial Verification
                </Badge>
                <h2 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                  The 4-Point Employer Verification Standard
                </h2>
                <p className="mt-4 text-ink-muted leading-relaxed">
                  Before any company can list an opening on Talora, our editorial team completes a
                  mandatory 4-step investigation. No automated scraper imports or anonymous job posts
                  are ever permitted.
                </p>
              </div>

              <MotionStagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {verificationCheckpoints.map((cp) => {
                  const Icon = cp.icon
                  return (
                    <MotionItem key={cp.step}>
                      <div className="flex h-full flex-col rounded-xl border border-hairline bg-canvas p-6 shadow-short transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transform-none">
                        <div className="flex items-center justify-between">
                          <div className="rounded-md bg-accent/10 p-2 text-accent-strong">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <span className="font-mono text-xs font-semibold text-ink-muted">
                            {cp.step}
                          </span>
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-ink">{cp.title}</h3>
                        <p className="mt-2 text-sm text-ink-muted leading-relaxed">{cp.description}</p>
                      </div>
                    </MotionItem>
                  )
                })}
              </MotionStagger>
            </div>
          </Reveal>
        </Section>

        {/* The 4-Point Talora Standard */}
        <Section className="mt-20">
          <Reveal>
            <div className="rounded-2xl border border-hairline bg-surface-1 p-8 md:p-12">
              <div className="mx-auto max-w-2xl text-center">
                <Badge variant="trust" className="mb-3">
                  Accountability Framework
                </Badge>
                <h2 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                  The 4-Point Talora Standard
                </h2>
                <p className="mt-4 text-ink-muted leading-relaxed">
                  We measure our success not by the raw volume of listings, but by the quality of
                  matches and the mutual respect experienced by candidates and employers.
                </p>
              </div>

              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {values.map((v) => (
                  <div key={v.title} className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 font-semibold text-ink">
                      <CheckCircle2 className="h-5 w-5 text-trust shrink-0" aria-hidden="true" />
                      <span>{v.title}</span>
                    </div>
                    <p className="text-sm text-ink-muted leading-relaxed pl-7">{v.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </Section>

        {/* Ready to explore */}
        <Section className="mt-20">
          <Reveal variant="scale">
            <div className="mx-auto max-w-3xl rounded-2xl bg-surface-2 p-8 text-center md:p-12 border border-hairline">
              <h2 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                Ready to explore?
              </h2>
              <p className="mt-3 text-ink-muted">
                Discover curated roles from verified teams or introduce your company to our
                community.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link href="/jobs" className={primaryCta}>
                  Browse curated jobs
                </Link>
                <Link href="/employers/contact" className={secondaryCta}>
                  Inquire as an employer
                </Link>
              </div>
            </div>
          </Reveal>
        </Section>
      </Container>
    </div>
  )
}
