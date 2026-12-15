'use client'

import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useFocusTrap } from '@/components/ui/use-focus-trap'
import { focusRing } from '@/components/ui/styles'
import {
  scheduleCandidateInterview,
  type EmployerCandidate,
} from '@/features/employers/api'
import { useToast } from '@/lib/toast-provider'

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120]

function todayInputValue(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

function downloadIcs(filename: string, content: string) {
  if (typeof window === 'undefined' || typeof URL.createObjectURL !== 'function') return

  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

interface ScheduleInterviewModalProps {
  candidate: EmployerCandidate | null
  onClose: () => void
}

export function ScheduleInterviewModal({ candidate, onClose }: ScheduleInterviewModalProps) {
  const { showToast } = useToast()
  const panelRef = useFocusTrap(Boolean(candidate), onClose)

  const [date, setDate] = useState(todayInputValue)
  const [time, setTime] = useState('09:00')
  const [durationMinutes, setDurationMinutes] = useState(60)
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')

  const mutation = useMutation({
    mutationFn: (input: {
      startTime: string
      durationMinutes: number
      location?: string
      notes?: string
    }) => scheduleCandidateInterview(candidate!.id, input),
    onSuccess: (result) => {
      downloadIcs(result.filename, result.content)
      showToast('success', 'Interview scheduled and calendar invite downloaded')
      onClose()
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error && error.message ? error.message : 'Could not schedule interview'
      showToast('error', message)
    },
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!candidate) return
    if (!date || !time) {
      showToast('error', 'Choose both a date and a time')
      return
    }
    const start = new Date(`${date}T${time}`)
    if (Number.isNaN(start.getTime())) {
      showToast('error', 'Choose a valid interview date and time')
      return
    }
    mutation.mutate({
      startTime: start.toISOString(),
      durationMinutes,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
    })
  }

  if (!candidate) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close interview scheduling dialog"
        className="fixed inset-0 w-full cursor-default bg-ink/50 backdrop-blur-xs transition-opacity motion-reduce:transition-none"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-interview-title"
        tabIndex={-1}
        className="relative z-10 flex max-h-full w-full max-w-lg flex-col overflow-y-auto rounded-2xl border border-hairline bg-surface-1 p-6 shadow-2xl outline-none"
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Interview scheduling
            </p>
            <h2 id="schedule-interview-title" className="text-lg font-bold text-ink">
              Schedule interview with {candidate.applicantName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close interview scheduler"
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-ink-muted hover:bg-surface-2 hover:text-ink ${focusRing}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="interview-date" className="block text-xs font-semibold text-ink">
                Date
              </label>
              <input
                id="interview-date"
                type="date"
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className={`mt-1 min-h-11 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink ${focusRing}`}
              />
            </div>
            <div>
              <label htmlFor="interview-time" className="block text-xs font-semibold text-ink">
                Time
              </label>
              <input
                id="interview-time"
                type="time"
                required
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className={`mt-1 min-h-11 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink ${focusRing}`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="interview-duration" className="block text-xs font-semibold text-ink">
              Duration (minutes)
            </label>
            <select
              id="interview-duration"
              value={durationMinutes}
              onChange={(event) => setDurationMinutes(Number(event.target.value))}
              className={`mt-1 min-h-11 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink ${focusRing}`}
            >
              {DURATION_OPTIONS.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes} minutes
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="interview-location" className="block text-xs font-semibold text-ink">
              Location or meeting link
            </label>
            <input
              id="interview-location"
              type="text"
              maxLength={500}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="https://meet.example.com/interview or office address"
              className={`mt-1 min-h-11 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-ink-muted ${focusRing}`}
            />
          </div>

          <div>
            <label htmlFor="interview-notes" className="block text-xs font-semibold text-ink">
              Notes
            </label>
            <textarea
              id="interview-notes"
              rows={3}
              maxLength={2000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Agenda, panel members, or preparation details…"
              className={`mt-1 block w-full rounded-md border border-hairline bg-canvas p-3 text-sm text-ink placeholder:text-ink-muted ${focusRing}`}
            />
          </div>

          <div className="mt-2 flex flex-col-reverse gap-2 border-t border-hairline pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className={`min-h-11 rounded-md border border-hairline bg-surface-1 px-4 text-sm font-medium text-ink hover:bg-surface-2 ${focusRing}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className={`min-h-11 rounded-md bg-accent-strong px-4 text-sm font-semibold text-canvas transition-colors hover:bg-accent-strong-hover disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
            >
              {mutation.isPending ? 'Scheduling…' : 'Schedule & download invite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
