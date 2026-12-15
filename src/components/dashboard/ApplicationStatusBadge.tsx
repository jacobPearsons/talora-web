import { Badge } from '@/components/ui'
import type { ApplicationStatus } from '@/lib/api/types'

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus
}

export function ApplicationStatusBadge({ status }: ApplicationStatusBadgeProps) {
  switch (status) {
    case 'RECEIVED':
      return <Badge variant="neutral">Received</Badge>
    case 'UNDER_REVIEW':
      return <Badge variant="accent">Under review</Badge>
    case 'SHORTLISTED':
      return <Badge variant="trust">Shortlisted</Badge>
    case 'HIRED':
      return <Badge variant="trust">Hired</Badge>
    case 'REJECTED':
      return <Badge variant="neutral">Not selected</Badge>
    case 'WITHDRAWN':
      return <Badge variant="neutral">Withdrawn</Badge>
    default:
      return <Badge variant="neutral">{status}</Badge>
  }
}
