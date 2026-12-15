'use client'

import { useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Alert, Button, Card, Input, Textarea } from '@/components/ui'
import { ApiError } from '@/lib/api/client'
import { contactFormSchema, submitContact, type ContactFormValues } from '@/features/contact/api'

const EMPTY_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const TOPIC_PRESETS = [
  'Candidate Support',
  'Employer Partnership',
  'Community Feedback',
  'Press / General Inquiry',
] as const

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function updateField(field: keyof ContactFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setServerError(null)

    const parsed = contactFormSchema.safeParse(values)
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (typeof key === 'string' && !fieldErrors[key]) {
          fieldErrors[key] = issue.message
        }
      }
      setErrors(fieldErrors)
      return
    }

    setPending(true)
    try {
      await submitContact(parsed.data)
      setSubmitted(true)
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to send your message right now. Please try again.'
      setServerError(message)
    } finally {
      setPending(false)
    }
  }

  if (submitted) {
    return (
      <Card className="p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-trust/10 text-trust">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-ink">Message received</h3>
        <p className="mt-2 text-ink-muted">
          Thank you for reaching out. A member of our team will review your note and respond
          promptly.
        </p>
        <div className="mt-6">
          <Button
            variant="secondary"
            onClick={() => {
              setValues(EMPTY_VALUES)
              setSubmitted(false)
            }}
          >
            Send another message
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6 md:p-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {serverError && (
          <Alert variant="error" title="Could not send message">
            {serverError}
          </Alert>
        )}

        <Input
          label="Your name"
          name="name"
          type="text"
          autoComplete="name"
          value={values.name}
          error={errors.name}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder="e.g. Elena Rostova"
          required
        />

        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          error={errors.email}
          onChange={(e) => updateField('email', e.target.value)}
          placeholder="elena@example.com"
          required
        />

        <div className="space-y-1.5">
          <Input
            label="Subject"
            name="subject"
            type="text"
            value={values.subject}
            error={errors.subject}
            onChange={(e) => updateField('subject', e.target.value)}
            placeholder="How can we help?"
            required
          />
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-medium text-ink-muted">Quick topics:</span>
            {TOPIC_PRESETS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => updateField('subject', topic)}
                className={`inline-flex min-h-11 items-center rounded-full px-3 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
                  values.subject === topic
                    ? 'bg-ink text-canvas font-medium'
                    : 'bg-surface-2 text-ink-muted hover:bg-surface-3 hover:text-ink'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <Textarea
          label="Message"
          name="message"
          value={values.message}
          error={errors.message}
          onChange={(e) => updateField('message', e.target.value)}
          placeholder="Tell us what you are looking for, share feedback, or ask a question..."
          rows={5}
          required
        />

        <Button type="submit" variant="primary" disabled={pending} className="w-full">
          {pending ? 'Sending message...' : 'Send message'}
        </Button>
      </form>
    </Card>
  )
}
