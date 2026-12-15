'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
} from 'lucide-react'
import { Badge } from '@/components/ui'
import type { AdminEmployer, AdminJob, EmployerInquiry } from '@/features/admin/types'

export interface AdminPriorityQueueProps {
  inquiries?: EmployerInquiry[]
  employers?: AdminEmployer[]
  jobs?: AdminJob[]
}

interface QueueItem {
  id: string
  title: string
  subtitle: string
  badgeLabel: string
  badgeVariant: 'warning' | 'error' | 'accent' | 'neutral'
  urgency: 'high' | 'medium'
  href: string
  type: 'inquiry' | 'employer' | 'job'
}

export function AdminPriorityQueue({
  inquiries = [],
  employers = [],
  jobs = [],
}: AdminPriorityQueueProps) {
  const [renderedAt] = useState(() => Date.now())

  const queueItems = useMemo(() => {
    const items: QueueItem[] = []
    const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000

    // 1. Inquiries older than 48 hours awaiting qualification
    for (const inq of inquiries) {
      if (inq.status === 'NEW') {
        const createdTime = new Date(inq.createdAt).getTime()
        const isOlderThan48h = isNaN(createdTime) || renderedAt - createdTime > FORTY_EIGHT_HOURS_MS
        if (isOlderThan48h) {
          items.push({
            id: `inq-${inq.id}`,
            title: inq.companyName,
            subtitle: `Contact: ${inq.contactName} (${inq.contactEmail || 'No email'})`,
            badgeLabel: 'Awaiting review > 48h',
            badgeVariant: 'error',
            urgency: 'high',
            href: '/admin/inquiries',
            type: 'inquiry',
          })
        }
      }
    }

    // 2. Employers pending verification
    for (const emp of employers) {
      if (emp.verificationStatus === 'PENDING' || emp.verificationStatus === 'LEAD') {
        items.push({
          id: `emp-${emp.id}`,
          title: emp.name,
          subtitle: `Domain: ${emp.website || 'No website'} | Status: ${emp.verificationStatus}`,
          badgeLabel: 'Pending verification',
          badgeVariant: 'warning',
          urgency: 'medium',
          href: `/admin/employers/${emp.id}`,
          type: 'employer',
        })
      }
    }

    // 3. Draft jobs awaiting review
    for (const job of jobs) {
      if (job.status === 'DRAFT') {
        items.push({
          id: `job-${job.id}`,
          title: job.title,
          subtitle: `Employer: ${job.employer?.name || 'Assigned'} | Draft`,
          badgeLabel: 'Draft awaiting sign-off',
          badgeVariant: 'neutral',
          urgency: 'medium',
          href: `/admin/jobs/${job.id}/edit`,
          type: 'job',
        })
      }
    }

    // Sort by high urgency first
    return items.sort((a, b) => (a.urgency === b.urgency ? 0 : a.urgency === 'high' ? -1 : 1))
  }, [inquiries, employers, jobs, renderedAt])

  if (queueItems.length === 0) {
    return (
      <section
        aria-labelledby="priority-triage-heading"
        className="rounded-xl border border-hairline bg-surface-1 p-5 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-trust/10 text-trust">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 id="priority-triage-heading" className="text-sm font-bold text-ink">
                Priority Triage Queue
              </h2>
              <p className="text-xs text-ink-muted">All urgent operational queues are clear</p>
            </div>
          </div>
          <span className="text-xs font-medium text-trust">0 Urgent Items</span>
        </div>
      </section>
    )
  }

  return (
    <section
      aria-labelledby="priority-triage-heading"
      className="rounded-xl border border-warning/40 bg-surface-1 p-5 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-warning/15 text-warning">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 id="priority-triage-heading" className="text-sm font-bold text-ink">
              Priority Triage Queue
            </h2>
            <p className="text-xs text-ink-muted">
              Immediate staff intervention required for SLA adherence
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-pill bg-warning/15 px-2.5 py-0.5 text-xs font-semibold text-warning">
          <Clock className="h-3 w-3" />
          <span>{queueItems.length} Urgent</span>
        </span>
      </div>

      <div className="divide-y divide-hairline">
        {queueItems.slice(0, 5).map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded bg-surface-2 text-ink-muted">
                {item.type === 'inquiry' && <Inbox className="h-3.5 w-3.5 text-error" />}
                {item.type === 'employer' && <Building2 className="h-3.5 w-3.5 text-warning" />}
                {item.type === 'job' && <FileText className="h-3.5 w-3.5 text-ink-subtle" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-xs font-semibold text-ink">{item.title}</p>
                  <Badge variant={item.badgeVariant}>{item.badgeLabel}</Badge>
                </div>
                <p className="truncate text-[11px] text-ink-muted">{item.subtitle}</p>
              </div>
            </div>

            <Link
              href={item.href}
              className="inline-flex items-center gap-1 self-start sm:self-auto rounded px-2.5 py-1 text-xs font-medium text-accent-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-strong shrink-0"
            >
              Resolve &rarr;
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}
