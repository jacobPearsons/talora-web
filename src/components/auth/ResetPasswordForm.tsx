'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { resetPassword } from '@/features/auth/api'
import { AuthFormShell, authLinkClass } from './AuthFormShell'
import { collectFieldErrors, errorMessage } from './form-utils'

const resetSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

type ResetValues = z.infer<typeof resetSchema>
type ResetField = keyof ResetValues
type ResetErrors = Partial<Record<ResetField, string>>

const resetFields: readonly ResetField[] = ['password', 'confirmPassword']

export function ResetPasswordForm({ token }: { token: string | null }) {
  const [values, setValues] = useState<ResetValues>({ password: '', confirmPassword: '' })
  const [errors, setErrors] = useState<ResetErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [complete, setComplete] = useState(false)
  const [pending, setPending] = useState(false)

  function updateField(field: ResetField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !token) return

    const parsed = resetSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(collectFieldErrors(parsed.error, resetFields))
      setServerError(null)
      return
    }

    setErrors({})
    setServerError(null)
    setPending(true)

    try {
      await resetPassword(token, parsed.data.password)
      setComplete(true)
    } catch (error) {
      setServerError(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  if (!token) {
    return (
      <AuthFormShell
        title="Reset link is incomplete"
        description="This password reset link is missing its token. Request a new link to continue."
        footer={
          <p>
            <Link href="/login" className={authLinkClass}>
              Back to sign in
            </Link>
          </p>
        }
      >
        <Alert variant="warning" title="Request a new link">
          Reset links are single-use and time-limited.{' '}
          <Link href="/forgot-password" className={authLinkClass}>
            Request another reset email
          </Link>
          .
        </Alert>
      </AuthFormShell>
    )
  }

  if (complete) {
    return (
      <AuthFormShell
        title="Password updated"
        description="Your password has been reset. Sign in with your new password to continue."
        footer={
          <p>
            <Link href="/login" className={authLinkClass}>
              Continue to sign in
            </Link>
          </p>
        }
      >
        <Alert variant="success" title="You are all set">
          For your security, other reset links are now invalid.
        </Alert>
      </AuthFormShell>
    )
  }

  return (
    <AuthFormShell
      title="Choose a new password"
      description="Set a new password for your Talora account. Use at least 8 characters."
      footer={
        <p>
          <Link href="/login" className={authLinkClass}>
            Back to sign in
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <Alert variant="error" title="We could not reset your password">
            {serverError}
          </Alert>
        )}
        <Input
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          className="min-h-11"
          value={values.password}
          error={errors.password}
          onChange={(event) => updateField('password', event.target.value)}
        />
        <Input
          label="Confirm new password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          className="min-h-11"
          value={values.confirmPassword}
          error={errors.confirmPassword}
          onChange={(event) => updateField('confirmPassword', event.target.value)}
        />
        <Button
          type="submit"
          className="min-h-11 w-full"
          disabled={pending}
          aria-busy={pending || undefined}
        >
          {pending ? 'Updating…' : 'Update password'}
        </Button>
      </form>
    </AuthFormShell>
  )
}
