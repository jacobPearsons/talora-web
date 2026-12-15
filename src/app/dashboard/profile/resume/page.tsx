'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ExternalLink, Printer } from 'lucide-react'
import { Alert, Badge, Skeleton } from '@/components/ui'
import { focusRing } from '@/components/ui/styles'
import {
  fetchMyCommunityProfile,
  myCommunityProfileQueryKey,
} from '@/features/community/api'
import { useAuth } from '@/lib/auth-provider'

const printStyle = `
  @media print {
    header,
    footer,
    nav,
    button {
      display: none !important;
    }
    body {
      background: #ffffff !important;
      color: #000000 !important;
    }
    .resume-sheet {
      border: 0 !important;
      box-shadow: none !important;
      background: #ffffff !important;
    }
    @page {
      margin: 16mm;
    }
  }
`

export default function ResumeBuilderPage() {
  const { user } = useAuth()
  const {
    data: profile,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: myCommunityProfileQueryKey,
    queryFn: fetchMyCommunityProfile,
  })

  const name = user?.name ?? 'Talora Member'
  const headline = profile?.headline ?? user?.headline ?? null
  const summary = profile?.bio ?? user?.bio ?? null
  const skills = profile?.skills ?? user?.skills ?? []
  const projects = profile?.projects ?? []

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <style>{printStyle}</style>

      <div className="print:hidden">
        <Link
          href="/dashboard/profile"
          className={`inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-ink-muted transition-colors hover:text-ink ${focusRing}`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to profile
        </Link>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-ink md:text-2xl">
              Resume builder
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              A clean, print-ready summary built from your Talora profile.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-ink/90 ${focusRing}`}
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Loading resume"
          className="space-y-4 rounded-xl border border-hairline bg-surface-1 p-8"
        >
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : error ? (
        <Alert variant="error" title="Could not load your resume">
          <p>We could not load your profile details. Please try again.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className={`mt-3 inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-semibold text-canvas ${focusRing}`}
          >
            Try again
          </button>
        </Alert>
      ) : (
        <article className="resume-sheet rounded-xl border border-hairline bg-surface-1 p-8 shadow-xs md:p-10">
          <header className="border-b border-hairline pb-6">
            <h2 className="text-3xl font-bold tracking-tight text-ink">{name}</h2>
            {headline && (
              <p className="mt-1 text-base font-medium text-accent-strong">
                {headline}
              </p>
            )}
          </header>

          <section aria-labelledby="resume-summary-heading" className="mt-6">
            <h3
              id="resume-summary-heading"
              className="text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Summary
            </h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
              {summary || 'No summary provided yet. Add a bio from your profile.'}
            </p>
          </section>

          <section aria-labelledby="resume-skills-heading" className="mt-6">
            <h3
              id="resume-skills-heading"
              className="text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Skills
            </h3>
            {skills.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <Badge key={skill} variant="neutral" size="sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">No skills listed yet.</p>
            )}
          </section>

          <section aria-labelledby="resume-projects-heading" className="mt-6">
            <h3
              id="resume-projects-heading"
              className="text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Projects
            </h3>
            {projects.length > 0 ? (
              <ul className="mt-3 space-y-4">
                {projects.map((project, index) => (
                  <li key={project.id ?? `${project.title}-${index}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-ink">
                        {project.title}
                      </h4>
                      {project.url && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-accent-strong hover:underline"
                        >
                          {project.url}
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    {project.description && (
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {project.description}
                      </p>
                    )}
                    {project.tags && project.tags.length > 0 && (
                      <p className="mt-1 text-xs text-ink-muted">
                        {project.tags.join(' · ')}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">
                No projects added yet. Add showcase projects from your profile.
              </p>
            )}
          </section>
        </article>
      )}
    </div>
  )
}
