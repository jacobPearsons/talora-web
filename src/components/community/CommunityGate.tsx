'use client'

import { useEffect, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'
import { ButtonLink, Skeleton } from '@/components/ui'
import { useAuth } from '@/lib/auth-provider'

export function CommunityGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  const targetPath = pathname || '/community'
  const encodedNext = encodeURIComponent(targetPath)
  const signupHref = `/signup?next=${encodedNext}`
  const loginHref = `/login?next=${encodedNext}`

  useEffect(() => {
    if (!loading && !user) {
      router.replace(signupHref)
    }
  }, [loading, user, router, signupHref])

  if (loading) {
    return (
      <div data-testid="community-gate-loading" className="space-y-6 py-4">
        <Skeleton className="h-12 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <section
        aria-labelledby="community-locked-heading"
        className="mx-auto max-w-2xl rounded-2xl border border-hairline bg-surface-1 p-8 text-center md:p-12"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent-strong">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2
          id="community-locked-heading"
          className="mt-5 font-display text-2xl font-semibold text-ink md:text-3xl"
        >
          Members-Only Community Sanctuary
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted md:text-base">
          Register a free Talora account to unlock the member directory, technical mentorship
          pairings, curated discussions, and live community gatherings.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href={signupHref} variant="primary" size="md">
            Create an Account
          </ButtonLink>
          <ButtonLink href={loginHref} variant="secondary" size="md">
            Sign in
          </ButtonLink>
        </div>
      </section>
    )
  }

  return <>{children}</>
}
