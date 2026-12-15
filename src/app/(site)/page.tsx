import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MessageSquare,
  Quote,
  Search,
  Send,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  Badge,
  ButtonLink,
  Card,
  Container,
  EmptyState,
  Reveal,
  Section,
} from '@/components/ui'
import { eyebrow, focusRing } from '@/components/ui/styles'
import { BRAND_ASSETS } from '@/brand'
import { safeServerPage } from '@/lib/api/server'
import type { JobSummary } from '@/lib/api/types'

export const revalidate = 60

const textLink = `font-medium text-accent-strong underline-offset-4 hover:underline ${focusRing}`

const verificationPoints = [
  {
    icon: BadgeCheck,
    title: 'Verified employers',
    description:
      'Every company is personally checked by our team before a role goes live.',
  },
  {
    icon: Briefcase,
    title: 'Curated roles',
    description:
      'We list a considered selection of openings, not every posting on the internet.',
  },
  {
    icon: HeartHandshake,
    title: 'Real people',
    description:
      'Human support on both sides of the hiring conversation, from first look to offer.',
  },
  {
    icon: Clock,
    title: 'Responsive SLA',
    description:
      'Direct dialogue under a strict response SLA—no automated ATS resume black holes.',
  },
]

const steps = [
  {
    icon: Search,
    title: 'Browse with confidence',
    description:
      'Explore roles from employers our team has already met and verified.',
  },
  {
    icon: Send,
    title: 'Apply like a person',
    description:
      'Share your story directly with a team that reads every application.',
  },
  {
    icon: Users,
    title: 'Meet the right people',
    description:
      'Move into a straightforward conversation with a real hiring team.',
  },
]

const trustProofPoints = [
  '100% human-verified',
  'Zero scrapers or bots',
  'Transparent compensation',
]

const platformMetrics = [
  {
    value: '100%',
    label: 'Personally Vetted',
    detail: 'Every employer verified through 4 rigorous checkpoints',
    icon: ShieldCheck,
  },
  {
    value: '< 24h',
    label: 'Response SLA',
    detail: 'Every employer inquiry reviewed directly by editorial staff',
    icon: Clock,
  },
  {
    value: 'Zero',
    label: 'Ghost Postings',
    detail: 'Only active, funded hiring mandates with real hiring managers',
    icon: CheckCircle2,
  },
  {
    value: '3 : 1',
    label: 'Signal Ratio',
    detail: 'Curated, high-intent applicants replace automated bot volume',
    icon: TrendingUp,
  },
]

const communityPillars = [
  {
    icon: Users,
    title: 'Member Directory',
    description: 'Verified engineers, designers, and craftspeople sharing verified work and profiles.',
    href: '/community/members',
  },
  {
    icon: HeartHandshake,
    title: 'Technical Mentorship',
    description: '1-on-1 pairings focused on architectural reviews, career growth, and craft mastery.',
    href: '/community/mentorship',
  },
  {
    icon: MessageSquare,
    title: 'Curated Discussions',
    description: 'High-signal community forums focused on systems design, compensation, and leadership.',
    href: '/community/forum',
  },
  {
    icon: Calendar,
    title: 'Virtual Salons & Events',
    description: 'Intimate technical salons and workshops with leading engineering practitioners.',
    href: '/community/events',
  },
]

const testimonials = [
  {
    quote:
      'We replaced a firehose of 400 automated resume submissions with three verified candidates who deeply understand our architecture and culture.',
    author: 'Marcus Vance',
    role: 'VP of Engineering',
    company: 'Northwind Studio (Verified Employer)',
  },
  {
    quote:
      'Finding technical work in a noise-free room where actual humans review every submission was the most dignified hiring experience of my career.',
    author: 'Elena Rostova',
    role: 'Staff Platform Engineer',
    company: 'Verified Community Member',
  },
]

function formatLocation(job: JobSummary): string {
  if (job.remote) {
    return job.location ? `Remote · ${job.location}` : 'Remote'
  }
  return job.location
}

function formatSalary(job: JobSummary): string | null {
  if (job.salaryMin === null && job.salaryMax === null) {
    return null
  }

  try {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: job.currency || 'USD',
      maximumFractionDigits: 0,
    })

    if (job.salaryMin !== null && job.salaryMax !== null) {
      return `${formatter.format(job.salaryMin)}–${formatter.format(job.salaryMax)}`
    }
    if (job.salaryMin !== null) {
      return `From ${formatter.format(job.salaryMin)}`
    }
    return `Up to ${formatter.format(job.salaryMax as number)}`
  } catch {
    return null
  }
}

interface HomeContentProps {
  jobs: JobSummary[]
}

export function HomeContent({ jobs }: HomeContentProps) {
  return (
    <>
      {/* Hero Section */}
      <Section className="pt-16 md:pt-24 lg:pt-28">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Reveal delay={0}>
                <p className={eyebrow}>Talora Community</p>
              </Reveal>

              <Reveal delay={0.06}>
                <h1 className="mt-4 font-display text-5xl leading-[1.02] tracking-[-0.02em] text-ink md:text-6xl lg:text-7xl">
                  Curated work. Real people.
                </h1>
              </Reveal>

              <Reveal delay={0.12}>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted md:text-xl">
                  Every employer is personally verified by the Talora team before a single role goes live.
                </p>
              </Reveal>

              <Reveal delay={0.18}>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href="/jobs" size="lg">
                    Browse verified jobs
                  </ButtonLink>
                  <ButtonLink href="/employers/contact" variant="secondary" size="lg">
                    For employers
                  </ButtonLink>
                </div>

                {/* Trust Proof Strip */}
                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-hairline/60 pt-6 text-sm text-ink-muted">
                  {trustProofPoints.map((proof) => (
                    <div key={proof} className="inline-flex items-center gap-2">
                      <BadgeCheck className="h-4 w-4 text-trust" aria-hidden="true" />
                      <span>{proof}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={0.2}>
                <div className="overflow-hidden rounded-2xl border border-hairline bg-surface-1 shadow-short transition-transform duration-500 ease-emphasized hover:scale-[1.01] motion-reduce:transform-none">
                  <Image
                    src={BRAND_ASSETS.heroGateway.src}
                    alt={BRAND_ASSETS.heroGateway.alt}
                    width={BRAND_ASSETS.heroGateway.width}
                    height={BRAND_ASSETS.heroGateway.height}
                    priority
                    className="h-auto w-full object-cover"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </Section>

      {/* Platform Vital Signs / Metric Strip */}
      <Section className="border-y border-hairline bg-surface-1 py-12 md:py-16">
        <Container>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {platformMetrics.map((metric, index) => {
              const Icon = metric.icon
              return (
                <Reveal key={metric.label} delay={index * 0.06}>
                  <div className="flex flex-col space-y-2 border-l-2 border-accent-strong/40 pl-4 transition-colors hover:border-accent-strong">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
                        {metric.value}
                      </span>
                      <Icon className="h-5 w-5 text-accent-strong" aria-hidden="true" />
                    </div>
                    <span className="text-sm font-semibold uppercase tracking-wider text-ink">
                      {metric.label}
                    </span>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {metric.detail}
                    </p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </Container>
      </Section>

      {/* Verification Points Grid */}
      <Section>
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {verificationPoints.map((point, index) => {
              const Icon = point.icon
              return (
                <Reveal key={point.title} delay={index * 0.08}>
                  <div className="border-t border-hairline pt-6">
                    <div className="inline-flex rounded-lg bg-accent/10 p-2 text-accent-strong">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <h2 className="mt-4 font-display text-xl text-ink">{point.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {point.description}
                    </p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </Container>
      </Section>

      {/* Featured Roles Section */}
      <Section>
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={eyebrow}>Featured</p>
              <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">
                Roles worth a closer look
              </h2>
            </div>
            <Link href="/jobs" className={textLink}>
              View all jobs
            </Link>
          </div>

          <div className="mt-8">
            {jobs.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-3">
                {jobs.map((job) => {
                  const salary = formatSalary(job)
                  return (
                    <Link
                      key={job.id}
                      href={`/jobs/${job.slug}`}
                      className="group block h-full focus-visible:outline-none"
                    >
                      <Card
                        variant="interactive"
                        className="flex h-full flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-display text-lg leading-snug text-ink transition-colors group-hover:text-accent-strong">
                              {job.title}
                            </h3>
                            <div className="flex shrink-0 items-center gap-2">
                              {job.featured && <Badge variant="accent">Featured</Badge>}
                              <ArrowUpRight
                                aria-hidden="true"
                                className="h-4 w-4 text-ink-muted opacity-0 transition-[opacity,transform] duration-200 ease-standard group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:transform-none"
                              />
                            </div>
                          </div>
                          <p className="mt-1 text-sm text-ink-muted">{job.company}</p>
                          <p className="mt-3 text-sm text-ink-muted">{formatLocation(job)}</p>
                        </div>
                        {salary && (
                          <p className="mt-4 border-t border-hairline/60 pt-3 text-sm font-medium text-ink">
                            {salary}
                          </p>
                        )}
                      </Card>
                    </Link>
                  )
                })}
              </div>
            ) : (
              <EmptyState
                icon={Briefcase}
                title="Featured roles are being curated"
                description="Our team is reviewing a fresh set of openings. Browse the full board or check back soon."
                action={
                  <Link href="/jobs" className={textLink}>
                    Browse all jobs
                  </Link>
                }
              />
            )}
          </div>
        </Container>
      </Section>

      {/* How Talora Works + 4-Point Verification Feature */}
      <Section className="bg-surface-1">
        <Container>
          <Reveal>
            <p className={eyebrow}>How Talora works</p>
            <h2 className="mt-3 max-w-2xl font-display text-3xl text-ink md:text-4xl">
              A shorter path to work that fits.
            </h2>
          </Reveal>

          <Reveal delay={0.08}>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((step, index) => {
                const Icon = step.icon
                return (
                  <li
                    key={step.title}
                    className="rounded-xl border border-hairline bg-canvas p-6 shadow-short"
                  >
                    <div className="flex items-center justify-between">
                      <div className="rounded-md bg-accent/10 p-1.5 text-accent-strong">
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs text-ink-muted">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl text-ink">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {step.description}
                    </p>
                  </li>
                )
              })}
            </ol>
          </Reveal>

          {/* 4-Point Human Verification Feature Workbench */}
          <Reveal delay={0.16}>
            <div className="mt-12 rounded-2xl border border-hairline bg-surface-2 p-8 shadow-short lg:p-10">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-6">
                  <Badge variant="accent">Human Inspection</Badge>
                  <h3 className="font-display text-2xl text-ink md:text-3xl">
                    The 4-Point Verification Workbench
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    We reject automated scraping. Before any role is listed on Talora, our editorial
                    team personally checks corporate registration, validates active hiring budgets,
                    reviews peer references, and conducts a 1-on-1 interview with the hiring manager.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/about#verification-standards"
                      className={`inline-flex min-h-11 items-center gap-1.5 font-medium text-accent-strong-hover underline decoration-accent-strong underline-offset-4 hover:decoration-accent-strong-hover ${focusRing}`}
                    >
                      <span>Read our verification standards</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-xl border border-hairline bg-surface-1 shadow-short">
                    <Image
                      src={BRAND_ASSETS.verificationInspection.src}
                      alt={BRAND_ASSETS.verificationInspection.alt}
                      width={BRAND_ASSETS.verificationInspection.width}
                      height={BRAND_ASSETS.verificationInspection.height}
                      className="h-auto w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* Community Ecosystem & Technical Salon Showcase */}
      <Section>
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <Reveal delay={0.08}>
                <div className="overflow-hidden rounded-2xl border border-hairline bg-surface-1 shadow-short transition-transform duration-500 ease-emphasized hover:scale-[1.01] motion-reduce:transform-none">
                  <Image
                    src={BRAND_ASSETS.mentorshipSalon.src}
                    alt={BRAND_ASSETS.mentorshipSalon.alt}
                    width={BRAND_ASSETS.mentorshipSalon.width}
                    height={BRAND_ASSETS.mentorshipSalon.height}
                    className="h-auto w-full object-cover"
                  />
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
              <Reveal>
                <p className={eyebrow}>The Community Network</p>
                <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">
                  A sanctuary for deep craft, mentorship, and quiet dialogue.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-muted">
                  Talora is more than a curated board. It is an intentional community of verified
                  engineers, designers, and practitioners who connect directly for architectural
                  critique, career advice, and salon discussions.
                </p>
              </Reveal>

              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                {communityPillars.map((pillar) => {
                  const Icon = pillar.icon
                  return (
                    <Link
                      key={pillar.title}
                      href={pillar.href}
                      className="group block rounded-xl border border-hairline bg-surface-1 p-4 shadow-xs transition-[border-color,background-color] hover:border-accent-strong/40 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-lg bg-accent/10 p-2 text-accent-strong transition-colors group-hover:bg-accent group-hover:text-canvas">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <h3 className="font-display text-base font-semibold text-ink group-hover:text-accent-strong transition-colors">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                        {pillar.description}
                      </p>
                    </Link>
                  )
                })}
              </div>

              <div className="pt-2">
                <ButtonLink href="/community" variant="secondary">
                  <span>Explore the community hub</span>
                  <ArrowRight className="h-4 w-4 ml-1.5" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Voices of the Network / Testimonial Quotes */}
      <Section className="bg-surface-1 border-t border-hairline">
        <Container>
          <div className="mx-auto max-w-3xl text-center space-y-3">
            <p className={eyebrow}>Verified Experiences</p>
            <h2 className="font-display text-3xl text-ink md:text-4xl">
              What happens when the noise disappears.
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Quiet hiring works better for teams that care deeply about their craft.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {testimonials.map((t, idx) => (
              <Reveal key={t.author} delay={idx * 0.1}>
                <Card
                  variant="interactive"
                  className="flex h-full flex-col justify-between p-6 sm:p-8"
                >
                  <div className="space-y-4">
                    <Quote className="h-6 w-6 text-accent-strong opacity-80" aria-hidden="true" />
                    <p className="text-base font-serif italic leading-relaxed text-ink">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 border-t border-hairline/60 pt-4">
                    <p className="font-display text-sm font-semibold text-ink">{t.author}</p>
                    <p className="text-xs text-ink-muted">{t.role}</p>
                    <p className="text-xs font-medium text-accent-strong mt-0.5">{t.company}</p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Final Employer CTA Section */}
      <Section>
        <Container>
          <Reveal>
            <div className="rounded-2xl border border-hairline bg-surface-2 px-6 py-12 text-center shadow-short md:px-12 md:py-16">
              <h2 className="font-display text-3xl text-ink md:text-4xl">
                Hiring? Let&apos;s talk.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-ink-muted">
                Talora works with a small number of employers we get to know. Tell us
                about your team and the role you need to fill.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <ButtonLink href="/employers/contact" size="lg">
                  Start an employer conversation
                </ButtonLink>
                <ButtonLink href="/employers" variant="secondary" size="lg">
                  Learn how we verify employers
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  )
}

export default async function HomePage() {
  const { items: jobs } = await safeServerPage<JobSummary>('/jobs?limit=3', 60)

  return <HomeContent jobs={jobs} />
}
