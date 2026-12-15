'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { forgotPassword } from '@/features/auth/api'
import { AuthFormShell, authLinkClass } from './AuthFormShell'
import { collectFieldErrors, errorMessage } from './form-utils'

const forgotSchema = z.object({
  email: z.email('Enter a valid email address'),
})

type ForgotValues = z.infer<typeof forgotSchema>
type ForgotErrors = Partial<Record<keyof ForgotValues, string>>

const forgotFields: readonly (keyof ForgotValues)[] = ['email']

export function ForgotPasswordForm() {
  const [values, setValues] = useState<ForgotValues>({ email: '' })
  const [errors, setErrors] = useState<ForgotErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const parsed = forgotSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(collectFieldErrors(parsed.error, forgotFields))
      setServerError(null)
      return
    }

    setErrors({})
    setServerError(null)
    setPending(true)

    try {
      await forgotPassword(parsed.data.email)
      setSent(true)
    } catch (error) {
      setServerError(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  if (sent) {
    return (
      <AuthFormShell
        title="Check your inbox"
        description="If that email is registered, a reset link has been sent. The link is time-limited, so use it soon."
        footer={
          <p>
            <Link href="/login" className={authLinkClass}>
              Back to sign in
            </Link>
          </p>
        }
      >
        <Alert variant="success" title="Reset email requested">
          Check your inbox and spam folder. If nothing arrives, confirm the address and try
          again.
        </Alert>
      </AuthFormShell>
    )
  }

  return (
    <AuthFormShell
      title="Forgot your password?"
      description="Enter the email on your Talora account and we will send a reset link if it matches."
      footer={
        <p>
          Remembered it?{' '}
          <Link href="/login" className={authLinkClass}>
            Back to sign in
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <Alert variant="error" title="We could not send the reset email">
            {serverError}
          </Alert>
        )}
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          className="min-h-11"
          value={values.email}
          error={errors.email}
          onChange={(event) =>
            setValues((current) => ({ ...current, email: event.target.value }))
          }
        />
        <Button
          type="submit"
          className="min-h-11 w-full"
          disabled={pending}
          aria-busy={pending || undefined}
        >
          {pending ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
    </AuthFormShell>
  )
}
