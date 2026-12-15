'use client'

import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, BellRing, Plus, Trash2 } from 'lucide-react'
import { Alert, Badge, Button, Card, EmptyState, Input, Skeleton } from '@/components/ui'
import {
  alertsQueryKey,
  createAlertSchema,
  createJobAlert,
  deleteJobAlert,
  fetchJobAlerts,
  type CreateAlertInput,
} from '@/features/alerts/api'
import type { JobAlert } from '@/lib/api/types'

interface FormState {
  query: string
  category: string
  location: string
  remote: boolean
  employmentType: string
  frequency: 'DAILY' | 'WEEKLY'
}

const EMPTY_FORM: FormState = {
  query: '',
  category: '',
  location: '',
  remote: false,
  employmentType: '',
  frequency: 'WEEKLY',
}

export default function JobAlertsPage() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [formValues, setFormValues] = useState<FormState>(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [actionError, setActionError] = useState<string | null>(null)
  const [successNotice, setSuccessNotice] = useState<string | null>(null)

  const {
    data: alerts,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: alertsQueryKey,
    queryFn: fetchJobAlerts,
  })

  const createMutation = useMutation({
    mutationFn: (input: CreateAlertInput) => createJobAlert(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsQueryKey })
      setFormValues(EMPTY_FORM)
      setShowForm(false)
      setActionError(null)
      setSuccessNotice('Alert created. A confirmation link has been sent to your email.')
    },
    onError: (err: Error) => {
      setActionError(err.message || 'Could not create job alert. Please try again.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteJobAlert(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: alertsQueryKey })
      setActionError(null)
      setSuccessNotice('Job alert removed.')
    },
    onError: (err: Error) => {
      setActionError(err.message || 'Could not delete job alert. Please try again.')
    },
  })

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setActionError(null)

    const payload: CreateAlertInput = {
      query: formValues.query || undefined,
      category: formValues.category || undefined,
      location: formValues.location || undefined,
      remote: formValues.remote ? true : undefined,
      employmentType: formValues.employmentType || undefined,
      frequency: formValues.frequency,
    }

    const parsed = createAlertSchema.safeParse(payload)
    if (!parsed.success) {
      const errors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (typeof key === 'string' && !errors[key]) {
          errors[key] = issue.message
        }
      }
      setFormErrors(errors)
      return
    }

    setFormErrors({})
    createMutation.mutate(parsed.data)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-ink md:text-2xl">
            Job Alerts
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Receive digests of new verified positions matching your criteria.
          </p>
        </div>

        {!showForm && (
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setShowForm(true)
              setSuccessNotice(null)
            }}
            className="inline-flex items-center gap-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create alert</span>
          </Button>
        )}
      </div>

      {successNotice && (
        <Alert variant="info" title="Notification">
          {successNotice}
        </Alert>
      )}

      {actionError && (
        <Alert variant="error" title="Action failed">
          {actionError}
        </Alert>
      )}

      {error && (
        <Alert variant="error" title="Could not load job alerts">
          <div className="flex items-center justify-between gap-4">
            <span>Failed to fetch your configured alerts.</span>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      {/* Create alert form */}
      {showForm && (
        <Card className="p-6 md:p-8 border-accent-strong/40">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <BellRing className="h-5 w-5 text-accent-strong" aria-hidden="true" />
              <span>Configure New Job Alert</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowForm(false)
                setFormErrors({})
              }}
            >
              Cancel
            </Button>
          </div>

          <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Role or Keyword"
                name="query"
                type="text"
                value={formValues.query}
                error={formErrors.query}
                onChange={(e) =>
                  setFormValues((v) => ({ ...v, query: e.target.value }))
                }
                placeholder="e.g. Design Systems or Rust"
              />

              <Input
                label="Category"
                name="category"
                type="text"
                value={formValues.category}
                error={formErrors.category}
                onChange={(e) =>
                  setFormValues((v) => ({ ...v, category: e.target.value }))
                }
                placeholder="e.g. Engineering, Design"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Location"
                name="location"
                type="text"
                value={formValues.location}
                error={formErrors.location}
                onChange={(e) =>
                  setFormValues((v) => ({ ...v, location: e.target.value }))
                }
                placeholder="e.g. San Francisco or Remote"
              />

              <Input
                label="Employment Type"
                name="employmentType"
                type="text"
                value={formValues.employmentType}
                error={formErrors.employmentType}
                onChange={(e) =>
                  setFormValues((v) => ({ ...v, employmentType: e.target.value }))
                }
                placeholder="e.g. Full-time, Contract"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
              <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  name="remote"
                  checked={formValues.remote}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, remote: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong"
                />
                <span>Remote roles only</span>
              </label>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-ink">Frequency:</span>
                <select
                  aria-label="Frequency"
                  value={formValues.frequency}
                  onChange={(e) =>
                    setFormValues((v) => ({
                      ...v,
                      frequency: e.target.value as 'DAILY' | 'WEEKLY',
                    }))
                  }
                  className="rounded-md border border-hairline bg-surface-1 px-3 py-1.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                >
                  <option value="WEEKLY">Weekly digest</option>
                  <option value="DAILY">Daily updates</option>
                </select>
              </div>
            </div>

            {/* Delivery Window & Simulator Preview */}
            <div className="rounded-lg border border-hairline bg-surface-2 p-3.5 text-xs text-ink-muted flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="font-semibold text-ink">Next scheduled delivery: </span>
                <span>
                  {formValues.frequency === 'DAILY'
                    ? 'Tomorrow at 08:00 UTC'
                    : 'Monday at 08:00 UTC'}
                </span>
              </div>
              <span className="text-accent-strong font-medium">
                Live simulation active · Instant digest dispatch on match
              </span>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                disabled={createMutation.isPending}
                className="w-full sm:w-auto"
              >
                {createMutation.isPending ? 'Saving alert...' : 'Create alert'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Alerts list */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : alerts && alerts.length > 0 ? (
        <div className="space-y-4">
          {alerts.map((alert: JobAlert) => {
            const criteria = [
              alert.query && `"${alert.query}"`,
              alert.category,
              alert.location,
              alert.remote && 'Remote',
              alert.employmentType,
            ].filter(Boolean)

            return (
              <Card key={alert.id} className="p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-accent-strong" aria-hidden="true" />
                      <h3 className="font-semibold text-ink">
                        {criteria.length > 0 ? criteria.join(' · ') : 'All curated openings'}
                      </h3>
                      <Badge variant="neutral">
                        {alert.frequency === 'DAILY' ? 'Daily' : 'Weekly'}
                      </Badge>
                    </div>

                    <p className="text-xs text-ink-muted">
                      Recipient: {alert.email}
                      {alert.confirmedAt ? (
                        <span className="text-trust ml-2">✓ Confirmed</span>
                      ) : (
                        <span className="text-ink-muted ml-2">Pending confirmation email</span>
                      )}
                    </p>

                    <p className="text-xs text-ink-muted">
                      Next{' '}
                      {alert.frequency === 'DAILY'
                        ? 'daily digest: Tomorrow at 08:00 UTC'
                        : 'weekly digest: Monday at 08:00 UTC'}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Delete this alert"
                    disabled={deleteMutation.isPending}
                    onClick={() => deleteMutation.mutate(alert.id)}
                  >
                    <Trash2 className="h-4 w-4 text-ink-muted hover:text-error" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <EmptyState
          icon={Bell}
          title="No active alerts"
          description="Create a job alert to receive curated roles delivered directly to your inbox according to your preferred frequency."
          action={
            <Button
              variant="primary"
              onClick={() => {
                setShowForm(true)
                setSuccessNotice(null)
              }}
            >
              Create your first alert
            </Button>
          }
        />
      )}
    </div>
  )
}
