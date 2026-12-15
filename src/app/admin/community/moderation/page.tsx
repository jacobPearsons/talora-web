'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, CheckCircle2, Flag, Loader2, Lock, ShieldAlert, Trash2 } from 'lucide-react'
import { Alert, Badge, Button, Card, EmptyState, Skeleton, focusRing } from '@/components/ui'
import {
  fetchAdminCommunityReports,
  resolveAdminCommunityReport,
} from '@/features/community/api'
import type { ForumReport, ResolveReportInput } from '@/features/community/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'

export default function AdminCommunityModerationPage() {
  const { user } = useAuth()
  const canModerate = canMutateContent(user?.role)
  const [resolvedFilter, setResolvedFilter] = useState<boolean>(false)
  const [actionPendingId, setActionPendingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const {
    data: reportsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'community', 'reports', resolvedFilter],
    queryFn: () => fetchAdminCommunityReports(resolvedFilter),
  })

  const reports = reportsData || []

  async function handleResolve(reportId: string, action: ResolveReportInput['action']) {
    setActionPendingId(reportId)
    setActionError(null)
    try {
      await resolveAdminCommunityReport(reportId, { action })
      await refetch()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to resolve moderation report'
      setActionError(msg)
    } finally {
      setActionPendingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Community Moderation
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Triage flagged discussion threads and replies to maintain community standards.
          </p>
        </div>
      </div>

      {actionError && (
        <Alert variant="error" title="Moderation action failed">
          {actionError}
        </Alert>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-2">
        <div role="group" aria-label="Moderation queue filter" className="flex gap-2">
          <button
            type="button"
            aria-pressed={!resolvedFilter}
            onClick={() => setResolvedFilter(false)}
            className={[
              'inline-flex min-h-11 items-center rounded-md px-3.5 py-2 text-sm font-medium transition-colors',
              focusRing,
              !resolvedFilter
                ? 'bg-ink text-canvas font-semibold'
                : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
            ].join(' ')}
          >
            Unresolved Reports
          </button>
          <button
            type="button"
            aria-pressed={resolvedFilter}
            onClick={() => setResolvedFilter(true)}
            className={[
              'inline-flex min-h-11 items-center rounded-md px-3.5 py-2 text-sm font-medium transition-colors',
              focusRing,
              resolvedFilter
                ? 'bg-ink text-canvas font-semibold'
                : 'text-ink-muted hover:bg-surface-2 hover:text-ink',
            ].join(' ')}
          >
            Resolved Archive
          </button>
        </div>

        <p aria-live="polite" className="text-xs text-ink-muted">
          {reports.length} {reports.length === 1 ? 'report' : 'reports'} shown
        </p>
      </div>

      {/* Content */}
      {isLoading ? (
        <div data-testid="moderation-loading" className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="border-hairline bg-surface-1 p-6 space-y-3">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-8 w-64" />
            </Card>
          ))}
        </div>
      ) : error ? (
        <Alert variant="error" title="Moderation queue unavailable">
          <p>We could not load the moderation queue.</p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        </Alert>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={resolvedFilter ? CheckCircle2 : ShieldAlert}
          title={resolvedFilter ? 'No resolved reports' : 'Moderation queue is clear'}
          description={
            resolvedFilter
              ? 'Archived moderation actions will appear here.'
              : 'No flagged content currently requires review.'
          }
        />
      ) : (
        <div className="space-y-4">
          {reports.map((report: ForumReport) => {
            const isPending = actionPendingId === report.id
            const targetType = report.threadId ? 'Thread' : 'Reply'
            const targetContent =
              report.thread?.title || report.post?.content || 'Content not available'

            return (
              <Card
                key={report.id}
                data-testid={`moderation-report-${report.id}`}
                className="border-hairline bg-surface-1 p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={report.resolved ? 'neutral' : 'warning'}>
                      {report.resolved ? 'Resolved' : 'Needs Review'}
                    </Badge>
                    <Badge variant="accent">{targetType}</Badge>
                    <span className="text-xs text-ink-muted">
                      Reported on {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                    <Flag className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
                    <span>Reporter: {report.reporter?.name || 'Anonymous Member'}</span>
                  </div>
                </div>

                <div className="rounded-md border border-hairline bg-surface-2 p-3 text-xs">
                  <span className="font-semibold text-ink">Reason: </span>
                  <span className="text-ink-muted">{report.reason}</span>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-ink uppercase tracking-wider">
                    Flagged Content:
                  </p>
                  <p className="rounded-md border border-hairline bg-canvas p-3 text-sm text-ink font-mono line-clamp-3">
                    {targetContent}
                  </p>
                </div>

                {!report.resolved && canModerate && (
                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-hairline">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleResolve(report.id, 'dismiss')}
                      className="text-ink-muted"
                    >
                      {isPending ? (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Dismiss Report
                    </Button>

                    {report.threadId && (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleResolve(report.id, 'lock_thread')}
                      >
                        <Lock className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                        Lock Thread
                      </Button>
                    )}

                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isPending}
                      className="text-error border-error/30 hover:bg-error/10"
                      onClick={() => handleResolve(report.id, 'delete_content')}
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      Delete Content
                    </Button>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
