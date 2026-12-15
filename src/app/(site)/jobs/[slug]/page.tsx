import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, BadgeCheck, MapPin, ShieldCheck } from 'lucide-react'
import { Badge, Breadcrumbs, Card, Container, Reveal, SafeImage, Section } from '@/components/ui'
import { ApplyForm } from '@/components/jobs/ApplyForm'
import { SaveJobButton } from '@/components/jobs/SaveJobButton'
import { ServerApiError, serverGet } from '@/lib/api/server'
import type { JobDetail } from '@/lib/api/types'
import { buildJobPostingJsonLd, buildJobPostingMetadata, serializeJsonLd } from '@/lib/seo'

export const revalidate = 60

const JOBS_REVALIDATE_SECONDS = 60

const primaryCta =
  'inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-6 py-3 text-base font-medium text-canvas transition-[background-color,transform] duration-150 ease-standard hover:bg-ink/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

const secondaryCta =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-ink-subtle px-5 py-2.5 text-sm font-medium text-ink transition-[background-color,transform] duration-150 ease-standard hover:bg-surface-2 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

const backLink =
  'inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

interface JobDetailPageProps {
  params: Promise<{ slug: string }>
}

async function getJob(slug: string): Promise<JobDetail> {
  try {
    return await serverGet<JobDetail>(
      `/jobs/${encodeURIComponent(slug)}`,
      JOBS_REVALIDATE_SECONDS,
    )
  } catch (error) {
    if (error instanceof ServerApiError && error.status === 404) {
      notFound()
    }
    throw error
  }
}

function formatSalary(job: JobDetail): string | null {
  if (job.salaryMin === null && job.salaryMax === null) return null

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

function formatLocation(job: JobDetail): string {
  if (job.remote) {
    return job.location ? `Remote · ${job.location}` : 'Remote'
  }
  return job.location || 'Location flexible'
}

function companyInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return initials || '?'
}

export async function generateMetadata({
  params,
}: JobDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const job = await getJob(slug)

  return buildJobPostingMetadata({
    title: job.title,
    company: job.company,
    location: formatLocation(job),
    description: job.description,
    slug: job.slug,
  })
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { slug } = await params
  const job = await getJob(slug)

  const jsonLd = serializeJsonLd(buildJobPostingJsonLd(job))
  const salary = formatSalary(job)
  const logoSrc = job.companyLogo ?? job.employer.logoUrl
  const verified = job.employer.verificationStatus === 'VERIFIED'

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <Section className="pb-8 pt-20 md:pb-10 md:pt-28">
        <Container>
          <Breadcrumbs
            items={[
              { label: 'Jobs', href: '/jobs' },
              { label: job.category, href: `/jobs?category=${encodeURIComponent(job.category)}` },
              { label: job.title },
            ]}
            className="mb-6"
          />

          <Link href="/jobs" className={backLink}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to jobs
          </Link>

          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-strong">
                {job.category}
              </p>
              <h1 className="mt-3 font-display text-4xl leading-tight text-ink md:text-5xl">
                {job.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <SafeImage
                  src={logoSrc}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 shrink-0 rounded-md border border-hairline bg-surface-1 object-contain p-1"
                  fallback={
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface-2 font-display text-sm text-ink-muted"
                    >
                      {companyInitials(job.company)}
                    </span>
                  }
                />
                <span className="text-base font-medium text-ink">{job.company}</span>
                {verified && (
                  <Badge variant="trust">
                    <BadgeCheck aria-hidden="true" className="mr-1 h-3.5 w-3.5" />
                    Verified employer
                  </Badge>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin aria-hidden="true" className="h-4 w-4 text-ink-subtle" />
                  {formatLocation(job)}
                </span>
                {job.remote && <Badge variant="trust">Remote</Badge>}
                {job.seniority && <Badge>{job.seniority}</Badge>}
                {job.employmentType && <Badge>{job.employmentType}</Badge>}
              </div>

              {salary && (
                <p className="mt-4 text-lg font-medium text-ink">
                  {salary}
                  <span className="ml-2 text-sm font-normal text-ink-muted">
                    per year
                  </span>
                </p>
              )}
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap md:w-auto md:flex-col">
              <div className="flex flex-col gap-2.5 sm:flex-row md:flex-col">
                <a href="#apply" className={primaryCta}>
                  Apply for this role
                </a>
                <a href="#apply-agreement" className={secondaryCta}>
                  <ShieldCheck className="h-4 w-4 text-trust" aria-hidden="true" />
                  Privacy & terms
                </a>
              </div>
              <SaveJobButton job={job} />
            </div>
          </div>

          {job.tags.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tags">
              {job.tags.map((tag) => (
                <li key={tag}>
                  <Badge>{tag}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </Section>

      <Section className="pt-0">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-10">
              <Reveal>
                <section aria-labelledby="role-overview">
                  <h2
                    id="role-overview"
                    className="font-display text-2xl text-ink md:text-3xl"
                  >
                    About the role
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-ink-muted">
                    {job.description}
                  </p>
                </section>
              </Reveal>

              {job.responsibilities.length > 0 && (
                <Reveal delay={0.05}>
                  <section aria-labelledby="role-responsibilities">
                    <h2
                      id="role-responsibilities"
                      className="font-display text-2xl text-ink md:text-3xl"
                    >
                      Responsibilities
                    </h2>
                    <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-ink-muted">
                      {job.responsibilities.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>
                </Reveal>
              )}

              {job.requirements.length > 0 && (
                <Reveal delay={0.08}>
                  <section aria-labelledby="role-requirements">
                    <h2
                      id="role-requirements"
                      className="font-display text-2xl text-ink md:text-3xl"
                    >
                      Requirements
                    </h2>
                    <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-ink-muted">
                      {job.requirements.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>
                </Reveal>
              )}
            </div>

            <aside aria-label="Role details" className="space-y-6 lg:self-start">
              <Reveal delay={0.05}>
                <Card>
                  <h2 className="font-display text-xl text-ink">At a glance</h2>
                  <dl className="mt-4 space-y-4 text-sm">
                    <div>
                      <dt className="font-medium text-ink">Location</dt>
                      <dd className="mt-1 text-ink-muted">{formatLocation(job)}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-ink">Employment type</dt>
                      <dd className="mt-1 text-ink-muted">
                        {job.employmentType || 'Not specified'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-ink">Seniority</dt>
                      <dd className="mt-1 text-ink-muted">
                        {job.seniority || 'Not specified'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-ink">Salary</dt>
                      <dd className="mt-1 text-ink-muted">
                        {salary ? `${salary} per year` : 'Not specified'}
                      </dd>
                    </div>
                  </dl>
                </Card>
              </Reveal>

              <Reveal delay={0.1}>
                <Card className="border-trust/30 bg-trust/10">
                  <p className="flex items-center gap-2 font-medium text-trust">
                    <BadgeCheck aria-hidden="true" className="h-4 w-4" />
                    {verified ? 'Verified by Talora' : 'Verification in progress'}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {verified
                      ? 'Our team has personally reviewed this employer before publishing the role. We only list companies we have spoken with and verified.'
                      : 'Our team is still completing the verification for this employer. Treat details with care until verification is complete.'}
                  </p>
                </Card>
              </Reveal>
            </aside>
          </div>
        </Container>
      </Section>

      <div id="apply" className="scroll-mt-24">
        <Section className="pt-0">
          <Container>
            <Reveal>
              <div className="mx-auto max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-strong">
                  Apply
                </p>
                <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">
                  Apply for this role
                </h2>
                <p className="mt-3 text-base leading-relaxed text-ink-muted">
                  Tell the hiring team a little about yourself. Every application is read
                  by a real person.
                </p>
                <div className="mt-8">
                  <ApplyForm slug={job.slug} jobTitle={job.title} />
                </div>
              </div>
            </Reveal>
          </Container>
        </Section>
      </div>
    </>
  )
}
