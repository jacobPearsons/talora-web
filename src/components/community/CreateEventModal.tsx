'use client'

import { useState, type FormEvent } from 'react'
import { AlertCircle, Calendar } from 'lucide-react'
import { Alert, Button, Dialog, Input, Textarea } from '@/components/ui'
import { createCommunityEvent } from '@/features/community/api'
import type { CommunityEvent } from '@/features/community/types'

export interface CreateEventModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (event: CommunityEvent) => void
}

interface EventFieldErrors {
  title?: string
  startDate?: string
  endDate?: string
}

const FORM_ID = 'create-event-form'
const DESCRIPTION = 'Schedule a community event with a title, dates, location, and agenda.'

export function CreateEventModal({ isOpen, onClose, onSuccess }: CreateEventModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('Virtual / Zoom')
  const [meetingUrl, setMeetingUrl] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [capacity, setCapacity] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<EventFieldErrors>({})

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const nextFieldErrors: EventFieldErrors = {}
    if (title.trim().length < 5) {
      nextFieldErrors.title = 'Title must be at least 5 characters long.'
    }
    if (!startDate) {
      nextFieldErrors.startDate = 'Start date and time are required.'
    }
    if (!endDate) {
      nextFieldErrors.endDate = 'End date and time are required.'
    } else if (startDate && new Date(endDate) <= new Date(startDate)) {
      nextFieldErrors.endDate = 'End date/time must be after start date/time.'
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors)
      return
    }

    setFieldErrors({})
    setIsSubmitting(true)
    setError(null)
    try {
      const created = await createCommunityEvent({
        title: title.trim(),
        description: description.trim(),
        location: location.trim() || 'Virtual / Zoom',
        meetingUrl: meetingUrl.trim() || undefined,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        capacity: capacity ? parseInt(capacity, 10) : undefined,
      })
      onSuccess(created)
      onClose()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create event.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Schedule Community Event"
      description={DESCRIPTION}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSubmitting}>
            Publish Event
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="error" className="flex items-start gap-2 text-xs">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </Alert>
        )}

        <div className="flex items-center gap-2 text-accent-strong">
          <Calendar className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm">Community calendar</span>
        </div>

        <Input
          id="event-title"
          label="Event Title"
          type="text"
          required
          hint="At least 5 characters."
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            setFieldErrors((current) => ({ ...current, title: undefined }))
          }}
          placeholder="e.g., AMA: Technical Hiring with Atlas Health Founders"
          disabled={isSubmitting}
          error={fieldErrors.title}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="event-start"
            label="Start Date & Time"
            type="datetime-local"
            required
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value)
              setFieldErrors((current) => ({ ...current, startDate: undefined }))
            }}
            disabled={isSubmitting}
            error={fieldErrors.startDate}
          />
          <Input
            id="event-end"
            label="End Date & Time"
            type="datetime-local"
            required
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value)
              setFieldErrors((current) => ({ ...current, endDate: undefined }))
            }}
            disabled={isSubmitting}
            error={fieldErrors.endDate}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="event-location"
            label="Location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Virtual / Zoom"
            disabled={isSubmitting}
          />
          <Input
            id="event-capacity"
            label="Capacity (Optional)"
            type="number"
            min="1"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            placeholder="e.g., 50"
            disabled={isSubmitting}
          />
        </div>

        <Input
          id="event-meeting-url"
          label="Meeting URL (Shared with attendees)"
          type="url"
          value={meetingUrl}
          onChange={(e) => setMeetingUrl(e.target.value)}
          placeholder="https://zoom.us/j/..."
          disabled={isSubmitting}
        />

        <Textarea
          id="event-description"
          label="Description & Agenda"
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Outline the session topics, guest speakers, and discussion format..."
          disabled={isSubmitting}
        />
      </form>
    </Dialog>
  )
}
