import { Badge } from '@/components/ui'
import type { InquiryStatus } from '@/features/admin/types'

export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  switch (status) {
    case 'NEW':
      return <Badge variant="accent">New</Badge>
    case 'CONTACTED':
      return <Badge variant="warning">Contacted</Badge>
    case 'QUALIFIED':
      return <Badge variant="trust">Qualified</Badge>
    case 'CONVERTED':
      return <Badge variant="trust">Converted</Badge>
    case 'DECLINED':
      return <Badge variant="error">Declined</Badge>
    default:
      return <Badge variant="neutral">{status}</Badge>
  }
}
