'use client'

import dynamic from 'next/dynamic'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Building2,
  CheckCircle2,
  Download,
  Filter,
  LayoutGrid,
  List,
  Lock,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { Alert, Badge, Button, EmptyState, ModalLoadingFallback, Skeleton } from '@/components/ui'
import { CandidateKanbanBoard } from '@/components/employers/CandidateKanbanBoard'
import { CandidateScorecardDrawer } from '@/components/employers/CandidateScorecardDrawer'
import { CandidateStatusBadge } from '@/components/employers/CandidateStatusBadge'
import { ScheduleInterviewModal } from '@/components/employers/ScheduleInterviewModal'
import { focusRing } from '@/components/ui/styles'
import {
  employerCandidatesQueryKey,
  fetchEmployerCandidates,
  updateCandidateStatus,
  type EmployerCandidate,
  type EmployerCandidateStatus,
} from '@/features/employers/api'
import { useAuth } from '@/lib/auth-provider'
import { useToast } from '@/lib/toast-provider'

const CandidateDetailDrawer = dynamic(
  () => import('@/components/employers/CandidateDetailDrawer').then((mod) => mod.CandidateDetailDrawer),
  { ssr: false, loading: () => <ModalLoadingFallback /> },
)

function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return dateString
  }
}

export default function EmployerCandidatesPage() {
  const { user, loading: authLoading } = useAuth()
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedJob, setSelectedJob] = useState('ALL')
  const [selectedStatus, setSelectedStatus] = useState('ALL')
  const [selectedCandidate, setSelectedCandidate] = useState<EmployerCandidate | null>(null)
  const [scorecardCandidate, setScorecardCandidate] = useState<EmployerCandidate | null>(null)
  const [scheduleCandidate, setScheduleCandidate] = useState<EmployerCandidate | null>(null)
  const [view, setView] = useState<'list' | 'board'>('list')

  const {
    data: portalData,
    isLoading: loadingData,
    error,
    refetch,
  } = useQuery({
    queryKey: employerCandidatesQueryKey,
    queryFn: fetchEmployerCandidates,
    enabled: Boolean(user),
    retry: false,
  })

  const statusMutation = useMutation({
    mutationFn: ({
      candidate,
      status,
    }: {
      candidate: EmployerCandidate
      status: EmployerCandidateStatus
    }) => updateCandidateStatus(candidate.id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employerCandidatesQueryKey })
      showToast('success', 'Candidate moved to the new stage')
    },
    onError: (mutationError: unknown) => {
      const message =
        mutationError instanceof Error && mutationError.message
          ? mutationError.message
          : 'Could not update candidate status'
      showToast('error', message)
    },
  })

  const employer = portalData?.employer
  const allCandidates = useMemo(() => portalData?.candidates ?? [], [portalData?.candidates])

  // Get distinct job titles for filter dropdown
  const jobOptions = useMemo(() => {
    const set = new Set<string>()
    allCandidates.forEach((c) => set.add(c.job.title))
    return Array.from(set)
  }, [allCandidates])

  // Filter candidates client-side
  const filteredCandidates = useMemo(() => {
    return allCandidates.filter((candidate) => {
      if (selectedJob !== 'ALL' && candidate.job.title !== selectedJob) {
        return false
      }
      if (selectedStatus !== 'ALL' && candidate.status !== selectedStatus) {
        return false
      }
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase().trim()
      const name = candidate.applicantName.toLowerCase()
      const email = candidate.applicantEmail.toLowerCase()
      const role = candidate.job.title.toLowerCase()
      const cover = candidate.coverLetter.toLowerCase()

      return name.includes(q) || email.includes(q) || role.includes(q) || cover.includes(q)
    })
  }, [allCandidates, searchQuery, selectedJob, selectedStatus])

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
            Sign in with the verified contact email associated with your company to access your candidate
            pipeline.
          </p>
          <div className="pt-2">
            <Link
              href="/login?next=/employer-portal/candidates"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-medium text-canvas hover:bg-ink/90 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Access denied / Unverified employer contact
  if (error) {
    const isForbidden =
      (error as { status?: number }).status === 403 ||
      error.message?.toLowerCase().includes('not associated') ||
      error.message?.toLowerCase().includes('forbidden')

    if (isForbidden) {
      return (
        <div className="py-16 max-w-lg mx-auto px-4">
          <div className="rounded-2xl border border-hairline bg-surface-1 p-8 text-center shadow-xs space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-warning/15 text-warning">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-ink">Employer Verification Required</h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Your account (<span className="font-medium text-ink">{user.email}</span>) is not
              linked as the contact email for any verified employer on Talora.
            </p>
            <p className="text-xs text-ink-muted">
              Every employer on Talora undergoes human verification. If your organization is already
              verified, please sign in with your primary company contact email.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/employers"
                className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-medium text-canvas hover:bg-ink/90 transition-colors"
              >
                Employer Verification Overview
              </Link>
              <Link
                href="/employers/contact"
                className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center rounded-md border border-hairline bg-surface-1 px-4 py-2 text-sm font-medium text-ink hover:bg-surface-2 transition-colors"
              >
                Contact Talora Team
              </Link>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="py-12 max-w-6xl mx-auto px-4">
        <Alert variant="error">
          <div className="flex flex-col gap-2">
            <span>Failed to load candidates. {error.message}</span>
            <div>
              <Button size="sm" variant="ghost" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          </div>
        </Alert>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Portal Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-hairline pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-ink font-bold">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">
                  {employer?.name ?? 'Employer Portal'}
                </h1>
                <Badge variant="trust">
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  Verified Employer
                </Badge>
              </div>
              <p className="text-xs text-ink-muted mt-0.5">
                Contact: <span className="font-medium text-ink">{employer?.contactName}</span> ({employer?.contactEmail})
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-lg border border-hairline bg-surface-1 px-3.5 py-1.5 text-xs">
            <span className="text-ink-muted">Total Applicants:</span>{' '}
            <span className="font-semibold text-ink">{allCandidates.length}</span>
          </div>
          <a
            href="/api/employer-portal/candidates/export"
            download
            aria-label="Export candidates as CSV"
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-hairline bg-surface-1 px-3 text-xs font-medium text-ink hover:bg-surface-2 ${focusRing}`}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </a>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="text"
            placeholder="Search candidates by name, email, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-md border border-hairline bg-surface-1 py-2 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Candidate view"
            className="inline-flex rounded-md border border-hairline bg-surface-1 p-1"
          >
            <button
              type="button"
              aria-pressed={view === 'list'}
              onClick={() => setView('list')}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded px-3 text-xs font-medium transition-colors ${
                view === 'list' ? 'bg-surface-2 text-ink' : 'text-ink-muted hover:text-ink'
              } ${focusRing}`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              List
            </button>
            <button
              type="button"
              aria-pressed={view === 'board'}
              onClick={() => setView('board')}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded px-3 text-xs font-medium transition-colors ${
                view === 'board' ? 'bg-surface-2 text-ink' : 'text-ink-muted hover:text-ink'
              } ${focusRing}`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              Board
            </button>
          </div>

          {jobOptions.length > 1 && (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-ink-muted" />
              <select
                value={selectedJob}
                onChange={(e) => setSelectedJob(e.target.value)}
                className={`min-h-11 rounded-md border border-hairline bg-surface-1 px-3 text-xs font-medium text-ink ${focusRing}`}
                aria-label="Filter by job position"
              >
                <option value="ALL">All Roles ({jobOptions.length})</option>
                {jobOptions.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className={`min-h-11 rounded-md border border-hairline bg-surface-1 px-3 text-xs font-medium text-ink ${focusRing}`}
            aria-label="Filter by application status"
          >
            <option value="ALL">All Statuses</option>
            <option value="RECEIVED">Received</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="INTERVIEWING">Interviewing</option>
            <option value="OFFERED">Offered</option>
            <option value="HIRED">Hired</option>
            <option value="REJECTED">Rejected</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {loadingData ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-hairline bg-surface-1 p-5 space-y-3">
              <div className="flex justify-between items-center">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-5 w-24" />
              </div>
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      ) : filteredCandidates.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No candidates found"
          description={
            allCandidates.length === 0
              ? 'No applicants have submitted applications for your published roles yet.'
              : 'No applicants match the current search filters.'
          }
        />
      ) : view === 'board' ? (
        <CandidateKanbanBoard
          candidates={filteredCandidates}
          onSelect={setSelectedCandidate}
          onMoveStage={(candidate, nextStatus) =>
            statusMutation.mutate({ candidate, status: nextStatus })
          }
          movingId={statusMutation.isPending ? statusMutation.variables?.candidate.id : null}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface-1 shadow-xs">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-hairline bg-surface-2 text-xs font-semibold text-ink-muted uppercase tracking-wider">
                <th className="px-5 py-3.5">Candidate</th>
                <th className="px-5 py-3.5">Applied Position</th>
                <th className="px-5 py-3.5">Applied Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {filteredCandidates.map((candidate) => (
                <tr key={candidate.id} className="hover:bg-surface-2/60 transition-colors">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-ink">{candidate.applicantName}</div>
                    <div className="text-xs text-ink-muted">{candidate.applicantEmail}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-medium text-ink">{candidate.job.title}</div>
                  </td>
                  <td className="px-5 py-4 text-xs text-ink-muted">
                    {formatDate(candidate.submittedAt)}
                  </td>
                  <td className="px-5 py-4">
                    <CandidateStatusBadge status={candidate.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setSelectedCandidate(candidate)}
                    >
                      Review
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Candidate Details Drawer */}
      {selectedCandidate && (
        <CandidateDetailDrawer
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
          onEvaluate={(candidate) => {
            setScorecardCandidate(candidate)
            setSelectedCandidate(null)
          }}
          onSchedule={(candidate) => {
            setScheduleCandidate(candidate)
            setSelectedCandidate(null)
          }}
        />
      )}

      <CandidateScorecardDrawer
        candidate={scorecardCandidate}
        onClose={() => setScorecardCandidate(null)}
      />

      <ScheduleInterviewModal
        candidate={scheduleCandidate}
        onClose={() => setScheduleCandidate(null)}
      />
    </div>
  )
}
