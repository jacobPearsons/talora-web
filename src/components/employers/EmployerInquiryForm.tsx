'use client'

import { useState, type FormEvent } from 'react'
import { BadgeCheck, CheckCircle2 } from 'lucide-react'
import { Alert, Button, Card, Input, Textarea } from '@/components/ui'
import { ApiError } from '@/lib/api/client'
import {
  employerInquirySchema,
  submitEmployerInquiry,
  type EmployerInquiryValues,
} from '@/features/employers/api'

interface FormState {
  companyName: string
  contactName: string
  contactEmail: string
  contactPhone: string
  website: string
  roleTitle: string
  hiringNeed: string
  headcount: string
  location: string
}

const EMPTY_VALUES: FormState = {
  companyName: '',
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  website: '',
  roleTitle: '',
  hiringNeed: '',
  headcount: '',
  location: '',
}

export function EmployerInquiryForm() {
  const [values, setValues] = useState<FormState>(EMPTY_VALUES)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [inquiryId, setInquiryId] = useState<string | null>(null)

  function updateField(field: keyof FormState, value: string) {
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

    const payload: EmployerInquiryValues = {
      companyName: values.companyName,
      contactName: values.contactName,
      contactEmail: values.contactEmail,
      contactPhone: values.contactPhone || undefined,
      website: values.website || undefined,
      roleTitle: values.roleTitle || undefined,
      hiringNeed: values.hiringNeed,
      headcount: values.headcount ? Number(values.headcount) : undefined,
      location: values.location || undefined,
    }

    const parsed = employerInquirySchema.safeParse(payload)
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
      const result = await submitEmployerInquiry(parsed.data)
      setInquiryId(result.id)
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to submit your inquiry. Please check your details and try again.'
      setServerError(message)
    } finally {
      setPending(false)
    }
  }

  if (inquiryId) {
    return (
      <Card className="p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-trust/10 text-trust">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-ink">Inquiry submitted</h3>
        <p className="mt-2 text-ink-muted">
          Thank you for introducing your company to Talora. Our curation team will review
          your hiring need and reach out within two business days to begin the verification
          process.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            variant="secondary"
            onClick={() => {
              setValues(EMPTY_VALUES)
              setInquiryId(null)
            }}
          >
            Submit another inquiry
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6 md:p-8">
      <div className="mb-6 flex items-start gap-3 rounded-lg border border-hairline bg-surface-2 p-4">
        <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-strong" aria-hidden="true" />
        <p className="text-sm text-ink-muted">
          Talora is a curated employer community. We personally verify every company and
          role to ensure honest compensation and real hiring intent.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {serverError && (
          <Alert variant="error" title="Submission failed">
            {serverError}
          </Alert>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          <Input
            label="Company name"
            name="companyName"
            type="text"
            value={values.companyName}
            error={errors.companyName}
            onChange={(e) => updateField('companyName', e.target.value)}
            placeholder="e.g. Acme Studio"
            required
          />

          <Input
            label="Company website"
            name="website"
            type="url"
            value={values.website}
            error={errors.website}
            onChange={(e) => updateField('website', e.target.value)}
            placeholder="https://example.com"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Input
            label="Your name"
            name="contactName"
            type="text"
            autoComplete="name"
            value={values.contactName}
            error={errors.contactName}
            onChange={(e) => updateField('contactName', e.target.value)}
            placeholder="e.g. Maya Lin"
            required
          />

          <Input
            label="Work email"
            name="contactEmail"
            type="email"
            autoComplete="email"
            value={values.contactEmail}
            error={errors.contactEmail}
            onChange={(e) => updateField('contactEmail', e.target.value)}
            placeholder="maya@example.com"
            required
          />
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Input
            label="Phone (optional)"
            name="contactPhone"
            type="tel"
            autoComplete="tel"
            value={values.contactPhone}
            error={errors.contactPhone}
            onChange={(e) => updateField('contactPhone', e.target.value)}
            placeholder="+1 (555) 012-3456"
          />

          <Input
            label="Role title you are hiring for"
            name="roleTitle"
            type="text"
            value={values.roleTitle}
            error={errors.roleTitle}
            onChange={(e) => updateField('roleTitle', e.target.value)}
            placeholder="e.g. Senior Systems Engineer"
          />

          <Input
            label="Headcount (optional)"
            name="headcount"
            type="number"
            min={1}
            max={500}
            value={values.headcount}
            error={errors.headcount}
            onChange={(e) => updateField('headcount', e.target.value)}
            placeholder="e.g. 2"
          />
        </div>

        <Input
          label="Location or remote preference"
          name="location"
          type="text"
          value={values.location}
          error={errors.location}
          onChange={(e) => updateField('location', e.target.value)}
          placeholder="e.g. Remote (US) or New York, NY"
        />

        <div className="space-y-1.5">
          <Textarea
            label="Describe your hiring need"
            name="hiringNeed"
            value={values.hiringNeed}
            error={errors.hiringNeed}
            onChange={(e) => updateField('hiringNeed', e.target.value)}
            placeholder="Tell us about the role, team context, timeline, and what kind of background you are looking for (at least 20 characters)..."
            rows={5}
            required
          />
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Minimum 20 characters</span>
            <span
              className={values.hiringNeed.trim().length >= 20 ? 'text-trust' : 'text-ink-muted'}
            >
              {values.hiringNeed.length} characters (20 minimum)
            </span>
          </div>
        </div>

        <Button type="submit" variant="primary" disabled={pending} className="w-full">
          {pending ? 'Submitting inquiry...' : 'Submit employer inquiry'}
        </Button>
      </form>
    </Card>
  )
}
