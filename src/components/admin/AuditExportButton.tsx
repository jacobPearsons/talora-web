'use client'

import { Download } from 'lucide-react'
import { Button } from '@/components/ui'
import type { AuditEvent } from '@/features/admin/types'

export interface AuditExportButtonProps {
  events: AuditEvent[]
  filename?: string
  className?: string
}

function escapeCsvField(val: unknown, forceQuote = false): string {
  if (val === null || val === undefined) return ''
  const str = typeof val === 'object' ? JSON.stringify(val) : String(val)
  if (forceQuote || str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function formatEventsCsv(events: AuditEvent[]): string {
  const headers = ['Timestamp', 'Actor', 'Action', 'Resource', 'Details']

  const rows = events.map((ev) => {
    const timestamp = ev.createdAt
    const actor = ev.User
      ? `${ev.User.name} (${ev.User.email})`
      : ev.actorId || 'System'
    const action = ev.action
    const resource =
      ev.resource && ev.resourceId && !ev.resource.includes(ev.resourceId)
        ? `${ev.resource}:${ev.resourceId}`
        : ev.resource || ''
    const details = ev.metadata && Object.keys(ev.metadata).length > 0 ? ev.metadata : ''

    return [
      escapeCsvField(timestamp),
      escapeCsvField(actor, true),
      escapeCsvField(action),
      escapeCsvField(resource),
      escapeCsvField(details),
    ].join(',')
  })

  return [headers.join(','), ...rows].join('\n')
}

export function AuditExportButton({
  events,
  filename = 'talora-audit-export.csv',
  className,
}: AuditExportButtonProps) {
  function handleExport() {
    if (!events.length) return
    const csvContent = formatEventsCsv(events)
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })

    if (typeof window !== 'undefined') {
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={handleExport}
      disabled={events.length === 0}
      className={className}
      aria-label="Export audit log to CSV"
    >
      <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
      Export CSV
    </Button>
  )
}
