import { Badge } from '@/components/ui'
import type { EmployerCandidateStatus } from '@/features/employers/api'

const STATUS_LABELS: Record<EmployerCandidateStatus, string> = {
  RECEIVED: 'Received',
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  SHORTLISTED: 'Shortlisted',
  INTERVIEWING: 'Interviewing',
  OFFERED: 'Offered',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
}

const STATUS_VARIANTS: Record<
  EmployerCandidateStatus,
  'neutral' | 'accent' | 'trust' | 'warning' | 'error'
> = {
  RECEIVED: 'neutral',
  SUBMITTED: 'neutral',
  UNDER_REVIEW: 'warning',
  SHORTLISTED: 'trust',
  INTERVIEWING: 'accent',
  OFFERED: 'accent',
  HIRED: 'trust',
  REJECTED: 'error',
  WITHDRAWN: 'neutral',
}

export function CandidateStatusBadge({ status }: { status: EmployerCandidateStatus }) {
  return <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
}
