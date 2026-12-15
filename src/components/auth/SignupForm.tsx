'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { register } from '@/features/auth/api'
import { useAuth } from '@/lib/auth-provider'
import { resolvePostAuthPath } from '@/lib/auth-redirect'
import { AuthFormShell, authLinkClass } from './AuthFormShell'
import { collectFieldErrors, errorMessage } from './form-utils'

const signupSchema = z.object({
  name: z
    .string()
    .min(1, 'Enter your name')
    .max(100, 'Name must be 100 characters or fewer'),
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type SignupValues = z.infer<typeof signupSchema>
type SignupField = keyof SignupValues
type SignupErrors = Partial<Record<SignupField, string>>

const signupFields: readonly SignupField[] = ['name', 'email', 'password']

export function SignupForm({ next }: { next?: string | null }) {
  const router = useRouter()
  const { setSession } = useAuth()
  const [values, setValues] = useState<SignupValues>({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<SignupErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  function updateField(field: SignupField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const parsed = signupSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(collectFieldErrors(parsed.error, signupFields))
      setServerError(null)
      return
    }

    setErrors({})
    setServerError(null)
    setPending(true)

    try {
      const result = await register(parsed.data)
      const user = setSession(result.user, result.accessToken)
      if (!user) {
        setServerError('We could not start your session. Please try signing up again.')
        return
      }
      router.push(resolvePostAuthPath(next, user.role))
      router.refresh()
    } catch (error) {
      setServerError(errorMessage(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthFormShell
      title="Create a seeker account"
      description="Talora accounts are for job seekers. Employers join by invitation after a verification conversation."
      footer={
        <p>
          Already have an account?{' '}
          <Link href="/login" className={authLinkClass}>
            Sign in
          </Link>
        </p>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <Alert variant="error" title="We could not create your account">
            {serverError}
          </Alert>
        )}
        <Input
          label="Full name"
          name="name"
          type="text"
          autoComplete="name"
          className="min-h-11"
          value={values.name}
          error={errors.name}
          onChange={(event) => updateField('name', event.target.value)}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          className="min-h-11"
          value={values.email}
          error={errors.email}
          onChange={(event) => updateField('email', event.target.value)}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          className="min-h-11"
          value={values.password}
          error={errors.password}
          onChange={(event) => updateField('password', event.target.value)}
        />
        <p className="text-xs text-ink-muted">Use at least 8 characters.</p>
        <Button
          type="submit"
          className="min-h-11 w-full"
          disabled={pending}
          aria-busy={pending || undefined}
        >
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
        <p className="text-sm text-ink-muted">
          Hiring?{' '}
          <Link href="/employers/contact" className={authLinkClass}>
            Talk to us about employer access
          </Link>
          .
        </p>
      </form>
    </AuthFormShell>
  )
}
