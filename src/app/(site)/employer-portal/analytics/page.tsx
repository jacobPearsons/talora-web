'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Building2, CheckCircle2, Lock, TrendingUp, Users, ArrowRight } from 'lucide-react'
import { Container, Skeleton } from '@/components/ui'
import { MetricCard } from '@/components/analytics/MetricCard'
import { FunnelChart } from '@/components/analytics/FunnelChart'
import { fetchEmployerFunnel } from '@/features/analytics/api'
import { useAuth } from '@/lib/auth-provider'

export default function EmployerAnalyticsPage() {
  const { user, loading: authLoading } = useAuth()

  const {
    data,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['employer', 'analytics', 'funnel'],
    queryFn: fetchEmployerFunnel,
    enabled: Boolean(user),
    retry: false,
  })

  if (authLoading) {
    // Match the signed-out card geometry so resolving auth does not shift the layout.
    return (
      <div className="py-16 max-w-md mx-auto px-4">
        <div className="rounded-2xl border border-hairline bg-surface-1 p-8 text-center shadow-xs space-y-4">
          <Skeleton className="mx-auto h-12 w-12 rounded-full" />
          <Skeleton className="mx-auto h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="mx-auto h-4 w-2/3" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    )
  }

  // Not signed in
  if (!user) {
    return (
      <div className="py-16 max-w-md mx-auto px-4">
        <div className="rounded-2xl border border-hairline bg-surface-1 p-8 text-center shadow-xs space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-ink">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-ink">Employer Sign-In Required</h1>
          <p className="text-sm text-ink-muted">
            Sign in with your verified company email to view your candidate conversion funnel and hiring metrics.
          </p>
          <div className="pt-2">
            <Link
              href="/login?next=/employer-portal/analytics"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-medium text-canvas hover:bg-ink/90 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Access denied / Unverified employer
  if (error) {
    return (
      <div className="py-16 max-w-lg mx-auto px-4">
        <div className="rounded-2xl border border-hairline bg-surface-1 p-8 text-center shadow-xs space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-ink">Verified Employer Access Only</h1>
          <p className="text-sm text-ink-muted">
            Candidate analytics and hiring insights are only accessible to team members with a verified employer account.
          </p>
          <div className="pt-2">
            <Link
              href="/employers"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent-strong px-4 py-2 text-sm font-medium text-canvas hover:bg-accent-strong-hover transition-colors"
            >
              Learn About Verification
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const funnel = data?.funnel
  const received = funnel?.received ?? 0
  const activeInPipeline =
    (funnel?.underReview ?? 0) +
    (funnel?.shortlisted ?? 0) +
    (funnel?.interviewing ?? 0) +
    (funnel?.offered ?? 0)
  const hired = funnel?.hired ?? 0
  const interviewConversionRate =
    received > 0
      ? Math.round((((funnel?.interviewing ?? 0) + (funnel?.offered ?? 0) + hired) / received) * 100)
      : 0

  return (
    <div className="py-8 md:py-12">
      <Container>
        {/* Navigation & Header */}
        <div className="mb-8 border-b border-hairline pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-accent-strong">
                  {data?.companyName ? `${data.companyName} · Portal` : 'Employer Portal'}
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
                Hiring Insights & Pipeline Funnel
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                Candidate progression rates, stage conversion velocity, and review pipeline health.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/employer-portal/candidates"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-hairline bg-surface-1 px-4 py-2 text-sm font-medium text-ink hover:bg-surface-2 transition-colors"
              >
                Candidate Pipeline
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-xl bg-surface-2" />
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-2xl bg-surface-2" />
          </div>
        ) : funnel ? (
          <div className="space-y-8">
            {/* Top Metric Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="Total Applications"
                value={received}
                subtext="received across active listings"
                icon={<Users className="h-4 w-4" />}
              />
              <MetricCard
                label="In Review Pipeline"
                value={activeInPipeline}
                subtext="under active consideration"
                icon={<Building2 className="h-4 w-4" />}
              />
              <MetricCard
                label="Hired Candidates"
                value={hired}
                subtext="successful talent matches"
                icon={<CheckCircle2 className="h-4 w-4" />}
              />
              <MetricCard
                label="Interview Rate"
                value={`${interviewConversionRate}%`}
                subtext="advanced to interview or offer"
                icon={<TrendingUp className="h-4 w-4" />}
              />
            </div>

            {/* Funnel Visual Card */}
            <div className="rounded-2xl border border-hairline bg-surface-1 p-6 md:p-8 shadow-xs">
              <div className="mb-6">
                <h2 className="font-display text-lg font-bold text-ink">
                  Candidate Conversion Funnel
                </h2>
                <p className="text-xs text-ink-muted">
                  Percentage of candidates progressing through each milestone from initial application to offer acceptance.
                </p>
              </div>

              {received === 0 ? (
                <div className="py-12 text-center text-sm text-ink-muted">
                  No applications received yet. As candidates discover your curated roles, their progress will appear here.
                </div>
              ) : (
                <FunnelChart data={funnel} />
              )}
            </div>
          </div>
        ) : null}
      </Container>
    </div>
  )
}
