'use client'

import { useQuery } from '@tanstack/react-query'
import { Alert } from '@/components/ui'
import { fetchAdminOverview, fetchVerificationVelocity } from '@/features/analytics/api'
import { MetricCard } from '@/components/analytics/MetricCard'
import { Briefcase, Building2, Clock, Users, UserCheck } from 'lucide-react'

export default function AdminAnalyticsPage() {
  const {
    data: overview,
    isLoading: isLoadingOverview,
    error: overviewError,
  } = useQuery({
    queryKey: ['admin', 'analytics', 'overview'],
    queryFn: fetchAdminOverview,
  })

  const {
    data: velocity,
    isLoading: isLoadingVelocity,
  } = useQuery({
    queryKey: ['admin', 'analytics', 'velocity'],
    queryFn: fetchVerificationVelocity,
  })

  return (
    <div className="space-y-8">
      <div className="border-b border-hairline pb-4">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
          Operations Analytics
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Platform KPIs, employer verification throughput, and candidate pipeline volume.
        </p>
      </div>

      {overviewError && (
        <Alert variant="error">
          Failed to load analytics metrics. Please ensure you have administrator privileges.
        </Alert>
      )}

      {/* Primary KPI Grid */}
      <section aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="sr-only">
          Platform Performance Metrics
        </h2>
        {isLoadingOverview ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-surface-2" />
            ))}
          </div>
        ) : overview ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Published Jobs"
              value={overview.publishedJobs}
              subtext={`of ${overview.totalJobs} total listings`}
              icon={<Briefcase className="h-4 w-4" />}
            />
            <MetricCard
              label="Verified Employers"
              value={overview.verifiedEmployers}
              subtext={`of ${overview.totalEmployers} total leads`}
              icon={<Building2 className="h-4 w-4" />}
            />
            <MetricCard
              label="Total Applications"
              value={overview.totalApplications}
              subtext="across all active roles"
              icon={<UserCheck className="h-4 w-4" />}
            />
            <MetricCard
              label="Platform Members"
              value={overview.totalUsers}
              subtext="registered seekers & team"
              icon={<Users className="h-4 w-4" />}
            />
          </div>
        ) : null}
      </section>

      {/* Verification Velocity & Trust Health */}
      <section aria-labelledby="velocity-heading" className="space-y-4">
        <div>
          <h2 id="velocity-heading" className="font-display text-lg font-semibold text-ink">
            Verification Velocity & Trust Operations
          </h2>
          <p className="text-xs text-ink-muted">
            Average turnaround time for vetting and approving prospective employer leads over the last 30 days.
          </p>
        </div>

        {isLoadingVelocity ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-surface-2" />
            ))}
          </div>
        ) : velocity ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MetricCard
              label="Avg Turnaround Time"
              value={
                velocity.averageVerificationHours < 24
                  ? `${velocity.averageVerificationHours}h`
                  : `${Math.round(velocity.averageVerificationHours / 24)} days`
              }
              subtext="from lead creation to full verification"
              icon={<Clock className="h-4 w-4" />}
            />
            <MetricCard
              label="Recent Verifications"
              value={velocity.verifiedInPeriod}
              subtext="employers vetted in the last 30 days"
              icon={<Building2 className="h-4 w-4" />}
            />
          </div>
        ) : null}
      </section>
    </div>
  )
}
