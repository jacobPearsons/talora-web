'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { login } from '@/features/auth/api'
import { useAuth } from '@/lib/auth-provider'
import { resolvePostAuthPath } from '@/lib/auth-redirect'
import { AuthFormShell, authLinkClass } from './AuthFormShell'
import { collectFieldErrors, errorMessage } from './form-utils'

const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

type LoginValues = z.infer<typeof loginSchema>
type LoginField = keyof LoginValues
type LoginErrors = Partial<Record<LoginField, string>>

const loginFields: readonly LoginField[] = ['email', 'password']

export function LoginForm({ next }: { next?: string | null }) {
  const router = useRouter()
  const { setSession } = useAuth()
  const [values, setValues] = useState<LoginValues>({ email: '', password: '' })
  const [errors, setErrors] = useState<LoginErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  function updateField(field: LoginField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const parsed = loginSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(collectFieldErrors(parsed.error, loginFields))
      setServerError(null)
      return
    }

    setErrors({})
    setServerError(null)
    setPending(true)

    try {
      const result = await login(parsed.data)
      const user = setSession(result.user, result.accessToken)
      if (!user) {
        setServerError('We could not start your session. Please try signing in again.')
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
      title="Sign in"
      description="Welcome back. Sign in to save jobs, track applications, and manage alerts."
      footer={
        <>
          <p>
            New to Talora?{' '}
            <Link href="/signup" className={authLinkClass}>
              Create a seeker account
            </Link>
          </p>
          <p>
            <Link href="/forgot-password" className={authLinkClass}>
              Forgot your password?
            </Link>
          </p>
        </>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <Alert variant="error" title="We could not sign you in">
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
          onChange={(event) => updateField('email', event.target.value)}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          className="min-h-11"
          value={values.password}
          error={errors.password}
          onChange={(event) => updateField('password', event.target.value)}
        />
        <Button
          type="submit"
          className="min-h-11 w-full"
          disabled={pending}
          aria-busy={pending || undefined}
        >
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthFormShell>
  )
}
