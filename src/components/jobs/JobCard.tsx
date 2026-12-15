import Link from 'next/link'
import { ArrowUpRight, BadgeCheck, MapPin } from 'lucide-react'
import { Badge, Card, SafeImage } from '@/components/ui'
import { focusRing } from '@/components/ui/styles'
import type { JobSummary } from '@/lib/api/types'
import { SkillMatchBadge } from './SkillMatchBadge'

interface JobCardProps {
  job: JobSummary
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

function companyInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return initials || '?'
}

export function JobCard({ job }: JobCardProps) {
  const salary = formatSalary(job)
  const tags = job.tags.slice(0, 3)
  const logoSrc = job.companyLogo ?? job.employer.logoUrl
  const verified = job.employer.verificationStatus === 'VERIFIED'

  return (
    <Link
      href={`/jobs/${job.slug}`}
      className={`group block h-full rounded-lg ${focusRing}`}
    >
      <Card variant="interactive" className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <SafeImage
              src={logoSrc}
              alt=""
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-md border border-hairline bg-surface-1 object-contain p-1"
              fallback={
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface-2 font-display text-sm text-ink-muted"
                >
                  {companyInitials(job.company)}
                </span>
              }
            />

            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg leading-snug text-ink transition-colors group-hover:text-accent-strong">
                {job.title}
              </h3>
              <p className="mt-1 text-sm text-ink-muted">{job.company}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {job.featured && <Badge variant="accent">Featured</Badge>}
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 text-ink-muted opacity-0 transition-[opacity,transform] duration-200 ease-standard group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:transform-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="h-4 w-4 text-ink-muted" />
            {job.location || 'Location flexible'}
          </span>
          {job.remote && <Badge variant="trust">Remote</Badge>}
          {job.match && (
            <SkillMatchBadge
              score={job.match.score}
              matched={job.match.matched}
              missing={job.match.missing}
            />
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
          {job.seniority && <span>{job.seniority}</span>}
          {job.seniority && job.employmentType && <span aria-hidden="true">·</span>}
          {job.employmentType && <span>{job.employmentType}</span>}
        </div>

        {salary && <p className="mt-2 text-sm font-medium text-ink">{salary}</p>}

        {tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
            {tags.map((tag) => (
              <li key={tag}>
                <Badge>{tag}</Badge>
              </li>
            ))}
          </ul>
        )}

        {verified && (
          <p className="mt-auto flex items-center gap-1.5 pt-5 text-xs font-medium text-trust">
            <BadgeCheck aria-hidden="true" className="h-4 w-4" />
            Verified employer
          </p>
        )}
      </Card>
    </Link>
  )
}
