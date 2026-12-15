import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { AuditEvent } from '@/features/admin/types'
import { AuditExportButton, formatEventsCsv } from '../AuditExportButton'

const mockEvents: AuditEvent[] = [
  {
    id: 'evt_1',
    action: 'EMPLOYER_VERIFIED',
    resource: 'Employer:emp_123',
    actorId: 'usr_staff_1',
    metadata: {},
    createdAt: '2026-11-10T12:00:00Z',
    User: { id: 'usr_staff_1', name: 'Staff Admin', email: 'admin@talora.internal' },
  },
]

describe('AuditExportButton', () => {
  it('formats RFC 4180 CSV with headers and escaped fields', () => {
    const csv = formatEventsCsv(mockEvents)
    expect(csv).toContain('Timestamp,Actor,Action,Resource')
    expect(
      csv,
    ).toContain(
      '2026-11-10T12:00:00Z,"Staff Admin (admin@talora.internal)",EMPLOYER_VERIFIED,Employer:emp_123',
    )
  })

  it('triggers download when clicked', () => {
    // Mock URL methods
    const createObjectURLMock = vi.fn().mockReturnValue('blob:test-url')
    const revokeObjectURLMock = vi.fn()
    window.URL.createObjectURL = createObjectURLMock
    window.URL.revokeObjectURL = revokeObjectURLMock

    render(<AuditExportButton events={mockEvents} filename="test-audit.csv" />)

    const btn = screen.getByRole('button', { name: /export audit log to csv/i })
    expect(btn).not.toBeDisabled()

    fireEvent.click(btn)

    expect(createObjectURLMock).toHaveBeenCalled()
    expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:test-url')
  })
})
