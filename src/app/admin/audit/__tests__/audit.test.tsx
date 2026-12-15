import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminAuditPage from '../page'
import type { AuditEvent } from '@/features/admin/types'

const authState = vi.hoisted(() => ({
  user: {
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@talora.local',
    role: 'admin' as string,
  },
  loading: false,
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

const adminApi = vi.hoisted(() => ({
  fetchAuditEvents: vi.fn(),
}))

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>()
  return { ...actual, ...adminApi }
})

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockEvents: AuditEvent[] = [
  {
    id: 'ev-1',
    actorId: 'admin-1',
    action: 'employer:verify',
    resource: 'employer',
    resourceId: 'emp-1',
    metadata: { employerName: 'Northwind Labs' },
    createdAt: new Date().toISOString(),
    User: { id: 'admin-1', name: 'Alice Admin', email: 'alice@talora.local' },
  },
  {
    id: 'ev-2',
    actorId: 'editor-1',
    action: 'job:publish',
    resource: 'job',
    resourceId: 'job-1',
    metadata: { jobTitle: 'Staff Systems Engineer' },
    createdAt: new Date().toISOString(),
    User: { id: 'editor-1', name: 'Edith Editor', email: 'edith@talora.local' },
  },
]

describe('Admin Security & Curation Audit Log', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    adminApi.fetchAuditEvents.mockResolvedValue(mockEvents)
  })

  it('renders audit event timeline with action, resource, and actor', async () => {
    renderWithClient(<AdminAuditPage />)

    expect(await screen.findByText('employer:verify')).toBeInTheDocument()
    expect(screen.getByText('job:publish')).toBeInTheDocument()
    expect(screen.getByText('Alice Admin (alice@talora.local)')).toBeInTheDocument()
    expect(screen.getByText('Edith Editor (edith@talora.local)')).toBeInTheDocument()
  })

  it('filters audit events by search query', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminAuditPage />)

    expect(await screen.findByText('employer:verify')).toBeInTheDocument()

    const searchInput = screen.getByLabelText(/filter audit events/i)
    await user.type(searchInput, 'job:publish')

    expect(screen.getByText('job:publish')).toBeInTheDocument()
    expect(screen.queryByText('employer:verify')).not.toBeInTheDocument()
  })

  it('filters audit events by category buttons', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminAuditPage />)

    expect(await screen.findByText('employer:verify')).toBeInTheDocument()
    expect(screen.getByText('job:publish')).toBeInTheDocument()

    // Filter by Jobs category
    const jobsFilter = screen.getByRole('button', { name: /^jobs$/i })
    await user.click(jobsFilter)
    expect(jobsFilter).toHaveAttribute('aria-pressed', 'true')

    expect(screen.getByText('job:publish')).toBeInTheDocument()
    expect(screen.queryByText('employer:verify')).not.toBeInTheDocument()

    // Filter by Verification category
    const verificationFilter = screen.getByRole('button', { name: /^verification$/i })
    await user.click(verificationFilter)
    expect(verificationFilter).toHaveAttribute('aria-pressed', 'true')
    expect(jobsFilter).toHaveAttribute('aria-pressed', 'false')

    expect(screen.getByText('employer:verify')).toBeInTheDocument()
    expect(screen.queryByText('job:publish')).not.toBeInTheDocument()
  })

  it('renders export CSV button connected to audit logs', async () => {
    renderWithClient(<AdminAuditPage />)

    expect(await screen.findByText('employer:verify')).toBeInTheDocument()

    const exportBtn = screen.getByRole('button', { name: /export audit log to csv/i })
    expect(exportBtn).toBeInTheDocument()
    expect(exportBtn).not.toBeDisabled()
  })
})
