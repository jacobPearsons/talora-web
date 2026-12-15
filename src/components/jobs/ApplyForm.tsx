'use client'

import Link from 'next/link'
import { BookmarkPlus, Check, RotateCcw, ShieldCheck } from 'lucide-react'
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { Alert, Button, Card, Input, Textarea } from '@/components/ui'
import { focusRing } from '@/components/ui/styles'
import { ApiError } from '@/lib/api/client'
import type { Application } from '@/lib/api/types'
import { useAuth } from '@/lib/auth-provider'
import {
  applicationFormSchema,
  RESUME_ACCEPT,
  resumeFileError,
  submitApplication,
  uploadResume,
} from '@/features/applications/api'

interface ApplyFormProps {
  slug: string
  jobTitle: string
}

interface FormValues {
  applicantName: string
  applicantEmail: string
  applicantPhone: string
  coverLetter: string
  portfolioUrl: string
}

const EMPTY_VALUES: FormValues = {
  applicantName: '',
  applicantEmail: '',
  applicantPhone: '',
  coverLetter: '',
  portfolioUrl: '',
}

const secondaryLink = `inline-flex min-h-11 items-center justify-center rounded-md border border-ink-subtle px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-surface-2 ${focusRing}`

const inlineDocLink = `font-medium text-accent-strong underline underline-offset-4 hover:text-accent-strong-hover rounded-sm ${focusRing}`

const DRAFT_EVENT = 'talora-apply-draft-change'

function draftStorageKey(slug: string): string {
  return `talora-apply-draft-${slug}`
}

function subscribeDraftStore(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener('storage', callback)
  window.addEventListener(DRAFT_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(DRAFT_EVENT, callback)
  }
}

function readDraftSnapshot(slug: string): string | null {
  try {
    return window.sessionStorage.getItem(draftStorageKey(slug))
  } catch {
    return null
  }
}

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {}

  for (const issue of issues) {
    const key = String(issue.path[0] ?? '')
    if (key && !errors[key]) errors[key] = issue.message
  }

  return errors
}

export function ApplyForm({ slug, jobTitle }: ApplyFormProps) {
  const { user, loading } = useAuth()
  const resumeId = useId()
  const termsId = useId()
  const [values, setValues] = useState<FormValues>(() => ({
    ...EMPTY_VALUES,
    applicantName: user?.name ?? '',
    applicantEmail: user?.email ?? '',
  }))
  const [syncedUserId, setSyncedUserId] = useState<string | null>(user?.id ?? null)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [draftNotice, setDraftNotice] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeError, setResumeError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [success, setSuccess] = useState<Application | null>(null)
  const successHeadingRef = useRef<HTMLHeadingElement>(null)

  const savedDraftRaw = useSyncExternalStore(
    subscribeDraftStore,
    () => readDraftSnapshot(slug),
    () => null,
  )

  const isSeeker = user?.role === 'seeker'

  useEffect(() => {
    if (success) successHeadingRef.current?.focus()
  }, [success])

  if (user && user.id !== syncedUserId) {
    setSyncedUserId(user.id)
    setValues((current) => ({
      ...current,
      applicantName: current.applicantName || user.name,
      applicantEmail: current.applicantEmail || user.email,
    }))
  }

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setDraftNotice(null)
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleTermsChange(checked: boolean) {
    setAcceptedTerms(checked)
    setErrors((current) => {
      if (!current.acceptedTerms) return current
      const next = { ...current }
      delete next.acceptedTerms
      return next
    })
  }

  function handleSaveDraft() {
    try {
      window.sessionStorage.setItem(draftStorageKey(slug), JSON.stringify(values))
      window.dispatchEvent(new Event(DRAFT_EVENT))
      setDraftNotice('Draft saved locally for this browser session.')
    } catch {
      setDraftNotice('Unable to store draft locally in this browser.')
    }
  }

  function handleRestoreDraft() {
    if (!savedDraftRaw) return
    try {
      const saved = JSON.parse(savedDraftRaw) as Partial<FormValues>
      setValues((current) => ({
        applicantName: saved.applicantName ?? current.applicantName,
        applicantEmail: saved.applicantEmail ?? current.applicantEmail,
        applicantPhone: saved.applicantPhone ?? current.applicantPhone,
        coverLetter: saved.coverLetter ?? current.coverLetter,
        portfolioUrl: saved.portfolioUrl ?? current.portfolioUrl,
      }))
      setErrors({})
      setDraftNotice('Saved draft restored.')
    } catch {
      setDraftNotice('Saved draft could not be parsed.')
    }
  }

  function handleResumeChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    setResumeFile(file)
    setResumeError(file ? resumeFileError(file) : null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    setServerError(null)

    const parsed = applicationFormSchema.safeParse(values)
    const nextErrors = parsed.success ? {} : fieldErrors(parsed.error.issues)

    if (!acceptedTerms) {
      nextErrors.acceptedTerms =
        'Please accept the Privacy Policy and Terms of Service before sending your application.'
    }

    if (!parsed.success || !acceptedTerms) {
      setErrors(nextErrors)
      return
    }

    setErrors({})

    if (isSeeker && resumeFile) {
      const fileError = resumeFileError(resumeFile)
      if (fileError) {
        setResumeError(fileError)
        return
      }
    }

    setPending(true)

    try {
      let resumePath: string | undefined
      let resumeFileName: string | undefined

      if (isSeeker && resumeFile) {
        const uploaded = await uploadResume(resumeFile)
        resumePath = uploaded.resumePath
        resumeFileName = uploaded.resumeFileName
      }

      const application = await submitApplication(slug, {
        ...parsed.data,
        resumePath,
        resumeFileName,
      })

      try {
        window.sessionStorage.removeItem(draftStorageKey(slug))
        window.dispatchEvent(new Event(DRAFT_EVENT))
      } catch {
        // Ignore storage cleanup errors
      }

      setSuccess(application)
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setServerError('You have already applied to this role.')
      } else if (error instanceof ApiError) {
        setServerError(error.message)
      } else {
        setServerError(
          'Something went wrong while sending your application. Please try again.',
        )
      }
    } finally {
      setPending(false)
    }
  }

  if (success) {
    return (
      <Card>
        <h2
          ref={successHeadingRef}
          tabIndex={-1}
          className="font-display text-xl font-semibold tracking-tight text-ink outline-none"
        >
          Application sent
        </h2>
        <Alert variant="success" className="mt-3">
          Thanks — your application for {jobTitle} is on its way. The hiring team will
          review it and follow up by email.
        </Alert>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/jobs" className={secondaryLink}>
            Browse more roles
          </Link>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {savedDraftRaw && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-hairline bg-surface-2 px-4 py-3 text-sm">
            <span className="text-ink-muted">
              A saved draft is available for this role.
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleRestoreDraft}
              disabled={pending}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore draft
            </Button>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Full name"
            name="applicantName"
            autoComplete="name"
            value={values.applicantName}
            onChange={(event) => updateField('applicantName', event.target.value)}
            error={errors.applicantName}
            disabled={pending}
            required
          />
          <Input
            label="Email address"
            name="applicantEmail"
            type="email"
            autoComplete="email"
            value={values.applicantEmail}
            onChange={(event) => updateField('applicantEmail', event.target.value)}
            error={errors.applicantEmail}
            disabled={pending}
            required
          />
        </div>

        <Input
          label="Phone number (optional)"
          name="applicantPhone"
          type="tel"
          autoComplete="tel"
          value={values.applicantPhone}
          onChange={(event) => updateField('applicantPhone', event.target.value)}
          error={errors.applicantPhone}
          disabled={pending}
        />

        <Input
          label="Portfolio URL (optional)"
          name="portfolioUrl"
          type="url"
          autoComplete="url"
          placeholder="https://"
          value={values.portfolioUrl}
          onChange={(event) => updateField('portfolioUrl', event.target.value)}
          error={errors.portfolioUrl}
          disabled={pending}
        />

        <Textarea
          label="Cover letter"
          name="coverLetter"
          value={values.coverLetter}
          onChange={(event) => updateField('coverLetter', event.target.value)}
          error={errors.coverLetter}
          disabled={pending}
          rows={8}
          required
        />

        {isSeeker && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={resumeId} className="text-sm font-medium text-ink">
              Resume (optional, PDF up to 10 MB)
            </label>
            <input
              id={resumeId}
              name="resume"
              type="file"
              accept={RESUME_ACCEPT}
              onChange={handleResumeChange}
              aria-invalid={resumeError ? true : undefined}
              aria-describedby={resumeError ? `${resumeId}-error` : undefined}
              disabled={pending}
              className={`rounded-md border bg-surface-1 px-3 py-2 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-surface-2 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-50 ${resumeError ? 'border-error' : 'border-ink-subtle'}`}
            />
            {resumeError ? (
              <p id={`${resumeId}-error`} role="alert" className="text-sm text-error">
                {resumeError}
              </p>
            ) : (
              <p className="text-xs text-ink-muted">
                Attach a PDF if you would like the employer to see your resume with this
                application.
              </p>
            )}
          </div>
        )}

        {/* Privacy & Terms of Use Agreement */}
        <fieldset
          id="apply-agreement"
          className={`scroll-mt-24 rounded-lg border p-4 transition-colors ${
            errors.acceptedTerms
              ? 'border-error bg-error/5'
              : 'border-hairline bg-surface-2/70'
          }`}
        >
          <legend className="flex items-center gap-2 px-1 text-xs font-semibold uppercase tracking-wider text-ink">
            <ShieldCheck className="h-4 w-4 text-trust" aria-hidden="true" />
            Privacy & Terms Agreement
          </legend>

          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-muted">
            <li>
              • Direct delivery only: your profile and materials go exclusively to this
              verified employer.
            </li>
            <li>
              • Zero data brokering: Talora never sells or broadcasts candidate records to
              ad networks.
            </li>
            <li>
              • Full agency: you may withdraw your application or request deletion at any
              time.
            </li>
          </ul>

          <div className="mt-3 flex items-start gap-3">
            <input
              id={termsId}
              name="acceptedTerms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) => handleTermsChange(event.target.checked)}
              aria-invalid={errors.acceptedTerms ? true : undefined}
              aria-describedby={errors.acceptedTerms ? `${termsId}-error` : undefined}
              disabled={pending}
              className="mt-0.5 h-6 w-6 shrink-0 rounded border-ink-subtle accent-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            />
            <label htmlFor={termsId} className="text-sm leading-snug text-ink">
              I agree to the{' '}
              <Link href="/privacy" className={inlineDocLink}>
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link href="/terms" className={inlineDocLink}>
                Terms of Service
              </Link>
              , and consent to sharing this application directly with the verified hiring
              team.
            </label>
          </div>

          {errors.acceptedTerms && (
            <p
              id={`${termsId}-error`}
              role="alert"
              className="mt-2 text-sm font-medium text-error"
            >
              {errors.acceptedTerms}
            </p>
          )}
        </fieldset>

        {serverError && (
          <Alert variant="error" title="Application not sent">
            {serverError}
          </Alert>
        )}

        {draftNotice && (
          <p role="status" className="flex items-center gap-1.5 text-xs font-medium text-trust">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {draftNotice}
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-muted">
            {loading
              ? 'Checking your account…'
              : isSeeker
                ? 'Signed in as a seeker. Your application will appear in your dashboard.'
                : 'Applying as a guest. You can create a seeker account any time.'}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={handleSaveDraft}
              disabled={pending}
            >
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
              Save draft
            </Button>
            <Button type="submit" loading={pending}>
              {pending ? 'Sending application…' : 'Send application'}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  )
}
