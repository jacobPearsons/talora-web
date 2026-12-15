import type { Metadata } from 'next'
import Link from 'next/link'
import { Briefcase } from 'lucide-react'
import { Container, EmptyState, MotionItem, MotionStagger, Reveal, Section } from '@/components/ui'
import { JobCard } from '@/components/jobs/JobCard'
import { JobFilters } from '@/components/jobs/JobFilters'
import {
  buildJobsQuery,
  fetchJobFacets,
  fetchJobs,
  hasActiveFilters,
  parseJobFilters,
  type JobsSearchParams,
} from '@/features/jobs/api'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Jobs',
  description:
    'Browse a considered selection of roles from employers personally verified by the Talora team.',
}

const clearLink =
  'inline-flex min-h-11 items-center justify-center rounded-md border border-ink-subtle px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

const nextLink =
  'inline-flex min-h-11 items-center justify-center rounded-md border border-ink-subtle px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

interface JobsPageProps {
  searchParams: Promise<JobsSearchParams>
}

function countLabel(total: number): string {
  return `${total} ${total === 1 ? 'role' : 'roles'}`
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const filters = parseJobFilters(await searchParams)
  const [jobsPage, facets] = await Promise.all([fetchJobs(filters), fetchJobFacets()])
  const { items, pagination } = jobsPage
  const filtering = hasActiveFilters(filters)

  const nextHref = pagination.cursor
    ? `/jobs?${buildJobsQuery({ ...filters, cursor: pagination.cursor })}`
    : null

  return (
    <>
      <Section className="pb-8 pt-20 md:pb-10 md:pt-28">
        <Container>
          <Reveal delay={0}>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-strong">
              Job board
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-4 max-w-3xl font-display text-5xl leading-tight text-ink md:text-6xl">
              Find work that fits.
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-4 max-w-xl text-lg text-ink-muted">
              A considered selection of roles from employers our team has met and
              verified — no endless scraped listings.
            </p>
          </Reveal>
        </Container>
      </Section>

      <Section className="pt-0">
        <Container>
          <Reveal delay={0.08}>
            <JobFilters filters={filters} facets={facets} />
          </Reveal>

          <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl text-ink md:text-3xl">Open roles</h2>
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-ink-muted">
              {countLabel(pagination.total)}
            </p>
          </div>

          {items.length > 0 ? (
            <MotionStagger className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((job) => (
                <MotionItem key={job.id}>
                  <JobCard job={job} />
                </MotionItem>
              ))}
            </MotionStagger>
          ) : (
            <EmptyState
              className="mt-6"
              icon={Briefcase}
              title={filtering ? 'No roles match those filters' : 'Roles are being curated'}
              description={
                filtering
                  ? 'Talora lists a small, considered set of verified roles. Try broader filters, or clear them to see everything currently open.'
                  : 'Our team is reviewing a fresh set of openings from verified employers. Check back soon — we would rather list fewer, better roles.'
              }
              action={
                <Link href="/jobs" className={clearLink}>
                  Clear filters
                </Link>
              }
            />
          )}

          {nextHref && (
            <div className="mt-10 flex justify-center">
              <Link href={nextHref} className={nextLink} aria-label="Next page of jobs">
                Next page
              </Link>
            </div>
          )}
        </Container>
      </Section>
    </>
  )
}
