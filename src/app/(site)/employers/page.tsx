import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  ClipboardList,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react'
import {
  Badge,
  Card,
  Container,
  MotionItem,
  MotionStagger,
  Reveal,
  Section,
} from '@/components/ui'
import { eyebrow, focusRing } from '@/components/ui/styles'
import { BRAND_ASSETS } from '@/brand'

export const metadata: Metadata = {
  title: 'For Employers | Talora Community',
  description:
    'Hire thoughtful talent without algorithmic noise. Learn about our employer verification and curation workflow.',
}

const primaryCta = `inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-ink px-6 py-3 text-base font-medium text-canvas transition-[background-color,transform] duration-150 ease-standard hover:bg-ink/90 active:scale-[0.98] motion-reduce:transform-none ${focusRing}`

const accentCta = `inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent-strong px-6 py-3 text-base font-medium text-canvas transition-[background-color,transform] duration-150 ease-standard hover:bg-accent-strong-hover active:scale-[0.98] motion-reduce:transform-none ${focusRing}`

const secondaryCta = `inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-ink-subtle px-6 py-3 text-base font-medium text-ink transition-[background-color,transform] duration-150 ease-standard hover:bg-surface-2 active:scale-[0.98] motion-reduce:transform-none ${focusRing}`

const verificationHighlights = [
  { label: 'Onboarding Call', value: '20 min' },
  { label: 'Publish Turnaround', value: '24–48h' },
  { label: 'Ghost Job Policy', value: 'Zero' },
  { label: 'ATS Integrations', value: 'Webhooks + URLs' },
]

const steps = [
  {
    step: '01',
    icon: ClipboardList,
    title: 'Submit an inquiry',
    description:
      'Share details about your company, your culture, and the specific role you are looking to fill. There is no automated self-posting.',
  },
  {
    step: '02',
    icon: UserCheck,
    title: 'Personal verification',
    description:
      'Our team connects directly with your hiring lead to confirm role scope, compensation fairness, and company verification requirements.',
  },
  {
    step: '03',
    icon: Sparkles,
    title: 'Curated publishing & introduction',
    description:
      'We publish your role to the Talora community with a verified trust mark, routing high-intent, qualified applicants straight to your team.',
  },
]

const benefits = [
  'Zero spam: Candidates apply deliberately; our community values fit over volume.',
  'Human oversight: Every submission is reviewed by real people who care about your time.',
  'Transparent expectations: Transparent salary ranges filter out misaligned candidates early.',
  'Verified employer badge: Demonstrates to top talent that your organization is vetted and accountable.',
  'No self-serve clutter: We protect our seekers from dubious listings, ensuring your role stands out.',
]

const comparisonPoints = [
  {
    dimension: 'Role Verification',
    traditional: 'Unverified automated web scrapers and bot reposts',
    talora: '1:1 Editorial verification call with hiring manager',
  },
  {
    dimension: 'Ghost Jobs Policy',
    traditional: '40%+ stale, expired, or non-existent listings',
    talora: 'Zero ghost jobs — strictly enforced 30-day freshness guarantee',
  },
  {
    dimension: 'Applicant Quality',
    traditional: '500+ untargeted automated bot resumes to sift through',
    talora: 'Considered, high-intent applications from vetted community peers',
  },
  {
    dimension: 'Compensation Transparency',
    traditional: 'Obscured or arbitrary estimated ranges',
    talora: 'Verified compensation verified prior to publishing',
  },
  {
    dimension: 'Recruiter Experience',
    traditional: 'Impersonal spam-laden transactional inbox',
    talora: 'Curated introductions with structured portfolio dossiers',
  },
]

const faqs = [
  {
    question: 'How does the employer verification process work?',
    answer:
      'After you submit an inquiry, our curation team schedules a 20-minute video onboarding call. We verify your corporate domain, confirm hiring lead identity, and review the role description and compensation structure to ensure alignment with our community standards.',
  },
  {
    question: 'What does it cost to list a role or partner with Talora?',
    answer:
      'We offer tiered partnerships tailored for growing teams, from single verified openings to comprehensive ecosystem sponsorships with direct community salon access. Inquire with our team for detailed options.',
  },
  {
    question: 'How quickly are verified roles published?',
    answer:
      'Once verification is completed and the job listing passes our editorial quality review, roles go live within 24 to 48 hours and are featured in our weekly verified alert digests.',
  },
  {
    question: 'Can we connect Talora applications to our ATS?',
    answer:
      'Yes. Talora supports custom tracking URLs, webhooks, and direct integrations with major applicant tracking systems including Greenhouse, Lever, Ashby, and Workday.',
  },
]

const hiringGoalsPillars = [
  { icon: ShieldCheck, label: 'Verified domain & budget' },
  { icon: Clock, label: '2-business-day curator reply' },
  { icon: BadgeCheck, label: 'No self-serve spam' },
]

export default function EmployersPage() {
  return (
    <div className="py-12 md:py-20">
      <Container>
        <header className="mx-auto max-w-3xl text-center">
          <Reveal delay={0}>
            <p className={eyebrow}>For Employers</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">
              Hire thoughtful talent without algorithmic noise.
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 text-lg leading-relaxed text-ink-muted">
              Talora is an invitation-and-curation network. We do not offer automated job posting
              or open self-registration. Instead, we work directly with verified hiring teams who
              treat candidates with dignity and respect.
            </p>
          </Reveal>
          <Reveal delay={0.14}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link href="/employers/contact" className={primaryCta}>
                Start employer inquiry
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/about" className={secondaryCta}>
                Read our curation promise
              </Link>
            </div>
          </Reveal>
        </header>

        {/* Verification SLA Strip */}
        <Reveal delay={0.16}>
          <div className="mt-14 grid grid-cols-2 gap-4 rounded-2xl border border-hairline bg-surface-1 p-5 shadow-short sm:grid-cols-4 md:p-6">
            {verificationHighlights.map((item) => (
              <div
                key={item.label}
                className="border-l-2 border-accent-strong/40 pl-3 transition-colors hover:border-accent-strong"
              >
                <p className="font-display text-2xl font-semibold text-ink">{item.value}</p>
                <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        <Section className="mt-20">
          <Reveal>
            <div className="text-center">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                How employer partnership works
              </h2>
              <p className="mt-3 text-ink-muted">
                A clear, accountable path from initial introduction to your next great teammate.
              </p>
            </div>
          </Reveal>

          <MotionStagger className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s) => {
              const Icon = s.icon
              return (
                <MotionItem key={s.step}>
                  <Card variant="interactive" className="relative h-full p-8">
                    <span className="font-mono text-xs font-bold tracking-widest text-ink-muted uppercase">
                      Step {s.step}
                    </span>
                    <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-lg bg-surface-2 text-accent-strong transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-6 text-xl font-semibold text-ink">{s.title}</h3>
                    <p className="mt-3 leading-relaxed text-ink-muted">{s.description}</p>
                  </Card>
                </MotionItem>
              )
            })}
          </MotionStagger>
        </Section>

        <Section className="mt-20">
          <Reveal variant="scale">
            <div className="rounded-2xl border border-hairline bg-surface-1 p-8 shadow-short md:p-12">
              <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                  <span className={eyebrow}>Signal Over Noise</span>
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                    Three vetted dossiers beat 300 automated bot resumes.
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Mass job boards have turned hiring into an arms race of AI bots spamming recruiters.
                    Talora restores calm: every applicant has been verified, members apply deliberately,
                    and we only route high-intent talent who truly fit your mission.
                  </p>
                  <div className="pt-2">
                    <Link href="/employers/contact" className={primaryCta}>
                      Inquire to partner
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-7">
                  <div className="overflow-hidden rounded-xl border border-hairline bg-surface-2 shadow-sm transition-transform duration-500 ease-emphasized hover:scale-[1.01] motion-reduce:transform-none">
                    <Image
                      src={BRAND_ASSETS.signalDossier.src}
                      alt={BRAND_ASSETS.signalDossier.alt}
                      width={BRAND_ASSETS.signalDossier.width}
                      height={BRAND_ASSETS.signalDossier.height}
                      className="h-auto w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </Section>

        <Section className="mt-20">
          <Reveal>
            <div className="rounded-2xl border border-hairline bg-surface-1 p-8 md:p-12">
              <div className="grid gap-10 md:grid-cols-2 md:items-center">
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                    Why hiring teams choose Talora
                  </h2>
                  <p className="mt-4 leading-relaxed text-ink-muted">
                    Most job platforms optimize for application volume, leaving recruiters sorting
                    through hundreds of unqualified resumes. Talora optimizes for intentionality,
                    high candidate context, and authentic connections.
                  </p>

                  <div className="mt-6 flex items-start gap-3 rounded-lg border border-hairline bg-surface-2 p-4">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-accent-strong" aria-hidden="true" />
                    <p className="text-xs leading-relaxed text-ink-muted">
                      <strong>Notice:</strong> We do not offer self-posting packages or automated
                      job syndication. All roles are vetted and published directly by the Talora
                      editorial team.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-surface-2/70"
                    >
                      <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-trust/10 text-trust">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                      <span className="text-sm leading-relaxed text-ink-muted">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </Section>

        {/* Comparison Section */}
        <Section className="mt-20">
          <Reveal>
            <div className="text-center">
              <span className={eyebrow}>Accountability</span>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                Traditional Job Boards vs. Talora Verified Network
              </h2>
              <p className="mt-3 text-ink-muted">
                See why leading engineering and product teams prefer curated signal over mass volume.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="mt-10 overflow-hidden rounded-xl border border-hairline bg-surface-1 shadow-short">
              <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-3 md:divide-x md:divide-y-0">
                <div className="hidden bg-surface-2 p-5 font-semibold text-ink md:block">
                  Dimension
                </div>
                <div className="bg-surface-2 p-5 font-semibold text-ink-muted">
                  Traditional Scraper Platforms
                </div>
                <div className="bg-surface-2 p-5 font-semibold text-trust">
                  Talora Verified Network
                </div>
              </div>

              <div className="divide-y divide-hairline">
                {comparisonPoints.map((point, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 p-5 transition-colors hover:bg-surface-2/50 md:grid-cols-3 md:items-center md:gap-4"
                  >
                    <div className="font-medium text-ink md:text-sm">
                      {point.dimension}
                    </div>
                    <div className="flex items-start gap-2 text-sm text-ink-muted">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" aria-hidden="true" />
                      <span>{point.traditional}</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-ink">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-trust" aria-hidden="true" />
                      <span className="font-medium">{point.talora}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </Section>

        {/* FAQ Accordion Section */}
        <Section className="mt-20">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <span className={eyebrow}>FAQ</span>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-3 text-ink-muted">
                Everything hiring teams need to know about our curation standards and partnership process.
              </p>
            </div>
          </Reveal>

          <MotionStagger className="mx-auto mt-10 max-w-3xl space-y-4">
            {faqs.map((faq, idx) => (
              <MotionItem key={idx}>
                <details className="group rounded-xl border border-hairline bg-surface-1 p-6 transition-[border-color,box-shadow] duration-200 hover:border-accent-strong/40 hover:shadow-short">
                  <summary
                    className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded text-base font-semibold text-ink ${focusRing}`}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                    {faq.answer}
                  </p>
                </details>
              </MotionItem>
            ))}
          </MotionStagger>
        </Section>

        {/* Upgraded Hiring Goals Showcase Section */}
        <Section className="mt-20">
          <Reveal variant="scale">
            <div className="relative overflow-hidden rounded-2xl border border-accent-strong/30 bg-surface-1 p-8 shadow-lifted md:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
              />
              <div className="relative mx-auto max-w-3xl text-center">
                <div className="flex justify-center">
                  <Badge variant="accent">Ready to Partner</Badge>
                </div>
                <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                  Tell us about your hiring goals
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
                  Submit your company inquiry and our curation team will review your role scope,
                  schedule a brief verification call, and follow up within two business days.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  {hiringGoalsPillars.map((pillar) => {
                    const Icon = pillar.icon
                    return (
                      <span
                        key={pillar.label}
                        className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-2 px-3.5 py-1.5 text-xs font-medium text-ink"
                      >
                        <Icon className="h-3.5 w-3.5 text-trust" aria-hidden="true" />
                        {pillar.label}
                      </span>
                    )
                  })}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <Link href="/employers/contact" className={accentCta}>
                    Submit an employer inquiry
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href="/terms#employer-standards" className={secondaryCta}>
                    Review employer standards
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </Section>
      </Container>
    </div>
  )
}
