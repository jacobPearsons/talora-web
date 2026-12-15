import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import JobAlertsPage from '../alerts/page'
import type { JobAlert } from '@/lib/api/types'

const alertsApi = vi.hoisted(() => ({
  fetchJobAlerts: vi.fn(),
  createJobAlert: vi.fn(),
  deleteJobAlert: vi.fn(),
}))

vi.mock('@/features/alerts/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/alerts/api')>()
  return { ...actual, ...alertsApi }
})

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockAlert: JobAlert = {
  id: 'alert-1',
  email: 'maya@example.com',
  frequency: 'WEEKLY',
  query: 'TypeScript',
  category: 'Engineering',
  location: 'Remote',
  remote: true,
  employmentType: 'Full-time',
  confirmedAt: '2026-10-10T00:00:00.000Z',
  unsubscribedAt: null,
  lastSentAt: null,
  createdAt: '2026-10-10T00:00:00.000Z',
}

describe('JobAlertsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    alertsApi.fetchJobAlerts.mockReset()
    alertsApi.createJobAlert.mockReset()
    alertsApi.deleteJobAlert.mockReset()
  })

  it('renders an empty state when no job alerts exist', async () => {
    alertsApi.fetchJobAlerts.mockResolvedValue([])
    renderWithClient(<JobAlertsPage />)

    expect(await screen.findByRole('heading', { name: /no active alerts/i })).toBeInTheDocument()
    expect(
      screen.getByText(/create a job alert to receive curated roles/i),
    ).toBeInTheDocument()
  })

  it('renders configured alerts with frequency badge and criteria', async () => {
    alertsApi.fetchJobAlerts.mockResolvedValue([mockAlert])
    renderWithClient(<JobAlertsPage />)

    expect(await screen.findByText(/"TypeScript" · Engineering · Remote · Remote · Full-time/i)).toBeInTheDocument()
    expect(screen.getByText('Weekly')).toBeInTheDocument()
    expect(screen.getByText(/✓ Confirmed/i)).toBeInTheDocument()
  })

  it('opens creation form, validates, and creates a new alert', async () => {
    const user = userEvent.setup()
    alertsApi.fetchJobAlerts.mockResolvedValue([])
    alertsApi.createJobAlert.mockResolvedValue({
      ...mockAlert,
      id: 'alert-2',
      query: 'Design Systems',
    })

    renderWithClient(<JobAlertsPage />)

    const createBtn = await screen.findByRole('button', { name: /create your first alert/i })
    await user.click(createBtn)

    expect(screen.getByText('Configure New Job Alert')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/role or keyword/i), 'Design Systems')
    await user.type(screen.getByLabelText(/category/i), 'Design')

    await user.click(screen.getByRole('button', { name: /^create alert$/i }))

    await waitFor(() =>
      expect(alertsApi.createJobAlert).toHaveBeenCalledWith({
        query: 'Design Systems',
        category: 'Design',
        frequency: 'WEEKLY',
      }),
    )
  })

  it('deletes an alert when the trash button is clicked', async () => {
    const user = userEvent.setup()
    alertsApi.fetchJobAlerts.mockResolvedValue([mockAlert])
    alertsApi.deleteJobAlert.mockResolvedValue(undefined)

    renderWithClient(<JobAlertsPage />)

    const deleteBtn = await screen.findByRole('button', { name: /delete this alert/i })
    await user.click(deleteBtn)

    await waitFor(() =>
      expect(alertsApi.deleteJobAlert).toHaveBeenCalledWith('alert-1'),
    )
  })

  it('displays delivery schedule estimate and updates with frequency', async () => {
    const user = userEvent.setup()
    alertsApi.fetchJobAlerts.mockResolvedValue([mockAlert])
    renderWithClient(<JobAlertsPage />)

    expect(await screen.findByText(/next weekly digest: monday at 08:00 utc/i)).toBeInTheDocument()

    const createBtn = screen.getByRole('button', { name: /create alert/i })
    await user.click(createBtn)

    expect(screen.getByText(/next scheduled delivery:/i)).toBeInTheDocument()
    expect(screen.getAllByText(/monday at 08:00 utc/i).length).toBeGreaterThanOrEqual(1)

    const freqSelect = screen.getByLabelText(/frequency/i)
    await user.selectOptions(freqSelect, 'DAILY')

    expect(screen.getByText(/tomorrow at 08:00 utc/i)).toBeInTheDocument()
  })
})
