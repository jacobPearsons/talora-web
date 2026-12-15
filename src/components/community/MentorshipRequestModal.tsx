'use client'

import { useState, type FormEvent } from 'react'
import { AlertCircle, HeartHandshake } from 'lucide-react'
import { Alert, Button, Dialog, Textarea } from '@/components/ui'
import { createMentorshipRequest } from '@/features/community/api'
import type { MentorUser } from '@/features/community/types'

export interface MentorshipRequestModalProps {
  isOpen: boolean
  mentor: MentorUser | null
  onClose: () => void
  onSuccess: () => void
}

const FORM_ID = 'mentorship-request-form'

export function MentorshipRequestModal({
  isOpen,
  mentor,
  onClose,
  onSuccess,
}: MentorshipRequestModalProps) {
  const [goal, setGoal] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [goalError, setGoalError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!mentor) return

    const trimmedGoal = goal.trim()
    if (trimmedGoal.length < 20) {
      setGoalError('Please provide at least 20 characters describing your goals and expectations.')
      return
    }

    setIsSubmitting(true)
    setError(null)
    setGoalError(null)
    try {
      await createMentorshipRequest({
        mentorId: mentor.id,
        goal: trimmedGoal,
      })
      setGoal('')
      onSuccess()
      onClose()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to submit mentorship request.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!mentor) return null

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Request Mentorship"
      description={`Connecting with ${mentor.name}`}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSubmitting}>
            Send Request
          </Button>
        </>
      }
    >
      {error && (
        <Alert variant="error" className="mb-4 flex items-start gap-2">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </Alert>
      )}

      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-lg border border-hairline bg-surface-2 p-3 text-xs text-ink-muted">
          <div className="flex items-center gap-2 text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/15 text-accent-strong">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-medium">Mentor Profile: {mentor.headline}</span>
          </div>
          {mentor.memberProfile?.skills && mentor.memberProfile.skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {mentor.memberProfile.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded border border-hairline bg-surface-1 px-1.5 py-0.5 text-[11px] font-medium text-ink-muted"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>

        <Textarea
          label="What are your goals for this mentorship?"
          id="mentorship-goal"
          value={goal}
          onChange={(e) => {
            setGoal(e.target.value)
            setGoalError(null)
          }}
          placeholder="e.g. I am transitioning into distributed systems and would appreciate guidance on scaling PostgreSQL, designing message bus architectures, and pacing staff-level interviews."
          rows={5}
          required
          error={goalError ?? undefined}
          hint="Minimum 20 characters. Be specific about what you hope to learn or work on together."
        />

        <div className="rounded-md bg-trust/10 p-3 text-xs text-trust">
          Mentors on Talora generously volunteer their time. Please be respectful of their
          commitments and prepare ahead for sessions.
        </div>
      </form>
    </Dialog>
  )
}
