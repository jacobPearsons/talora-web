'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ExternalLink } from 'lucide-react'
import { Alert, Skeleton } from '@/components/ui'
import { focusRing } from '@/components/ui/styles'
import { updateMyProfile } from '@/features/auth/api'
import {
  fetchMyCommunityProfile,
  myCommunityProfileQueryKey,
  updateMyCommunityProfile,
} from '@/features/community/api'
import type { PortfolioProject } from '@/features/community/types'
import { ApiError, getAccessToken } from '@/lib/api/client'
import { useAuth } from '@/lib/auth-provider'
import { useToast } from '@/lib/toast-provider'
import { ProjectGalleryEditor } from './ProjectGalleryEditor'

const USERNAME_PATTERN = /^[a-z0-9_-]{3,30}$/

const fieldClass = `mt-1 block min-h-11 w-full rounded-md border border-hairline bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted ${focusRing}`

export function PortfolioSection() {
  const { user, setSession } = useAuth()
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const {
    data: profile,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: myCommunityProfileQueryKey,
    queryFn: fetchMyCommunityProfile,
  })

  const [username, setUsername] = useState(user?.username ?? '')
  const [prevUserUsername, setPrevUserUsername] = useState(user?.username ?? '')
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [savingUsername, setSavingUsername] = useState(false)
  const [savingVisibility, setSavingVisibility] = useState(false)
  const [savingProjects, setSavingProjects] = useState(false)

  if ((user?.username ?? '') !== prevUserUsername) {
    setPrevUserUsername(user?.username ?? '')
    setUsername(user?.username ?? '')
  }

  const isPublic = profile?.isPublic ?? false
  const projects = profile?.projects ?? []

  async function handleUsernameSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextUsername = username.trim().toLowerCase()

    if (!USERNAME_PATTERN.test(nextUsername)) {
      setUsernameError(
        'Use 3–30 lowercase letters, numbers, hyphens, or underscores.',
      )
      return
    }

    setUsernameError(null)
    setSavingUsername(true)
    try {
      const updated = await updateMyProfile({ username: nextUsername })
      const savedUsername = updated.username ?? nextUsername
      setUsername(savedUsername)
      if (user) {
        setSession(
          { ...user, ...updated, username: savedUsername, role: user.role },
          getAccessToken() ?? '',
        )
      }
      showToast('success', 'Your public username has been saved.')
    } catch (err) {
      showToast(
        'error',
        err instanceof ApiError
          ? err.message
          : 'Could not save your username. Please try again.',
      )
    } finally {
      setSavingUsername(false)
    }
  }

  async function handleToggleVisibility() {
    const nextVisibility = !isPublic
    setSavingVisibility(true)
    try {
      const updated = await updateMyCommunityProfile({ isPublic: nextVisibility })
      queryClient.setQueryData(myCommunityProfileQueryKey, updated)
      showToast(
        'success',
        nextVisibility
          ? 'Your public talent profile is now live.'
          : 'Your talent profile is now private.',
      )
    } catch (err) {
      showToast(
        'error',
        err instanceof ApiError
          ? err.message
          : 'Could not update profile visibility. Please try again.',
      )
    } finally {
      setSavingVisibility(false)
    }
  }

  async function handleSaveProjects(nextProjects: PortfolioProject[]) {
    setSavingProjects(true)
    try {
      const updated = await updateMyCommunityProfile({ projects: nextProjects })
      queryClient.setQueryData(myCommunityProfileQueryKey, updated)
      showToast('success', 'Showcase projects saved.')
    } catch (err) {
      showToast(
        'error',
        err instanceof ApiError
          ? err.message
          : 'Could not save your projects. Please try again.',
      )
      throw err
    } finally {
      setSavingProjects(false)
    }
  }

  if (isLoading) {
    return (
      <section
        aria-labelledby="portfolio-heading"
        aria-busy="true"
        className="rounded-xl border border-hairline bg-surface-1 p-6 shadow-xs"
      >
        <h3 id="portfolio-heading" className="text-base font-semibold text-ink">
          Public Talent Profile
        </h3>
        <div className="mt-4 space-y-3">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-2/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section aria-labelledby="portfolio-heading">
        <h3 id="portfolio-heading" className="sr-only">
          Public Talent Profile
        </h3>
        <Alert variant="error" title="Could not load your portfolio">
          <p>
            {error instanceof ApiError
              ? error.message
              : 'We could not load your public profile settings.'}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className={`mt-3 inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-semibold text-canvas ${focusRing}`}
          >
            Try again
          </button>
        </Alert>
      </section>
    )
  }

  return (
    <section aria-labelledby="portfolio-heading" className="space-y-6">
      <div>
        <h3 id="portfolio-heading" className="text-base font-semibold text-ink">
          Public Talent Profile
        </h3>
        <p className="mt-1 text-sm text-ink-muted">
          Claim a username to share a public profile at{' '}
          <span className="font-medium text-ink">/talent/your-username</span>.
          Your email and phone number are never shown publicly.
        </p>
      </div>

      <div className="rounded-xl border border-hairline bg-surface-1 p-6 shadow-xs">
        <form onSubmit={(event) => void handleUsernameSubmit(event)} noValidate>
          <label htmlFor="talent-username" className="text-sm font-medium text-ink">
            Public username
          </label>
          <div className="mt-1 flex flex-col gap-3 sm:flex-row">
            <input
              id="talent-username"
              type="text"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value)
                if (usernameError) setUsernameError(null)
              }}
              aria-invalid={usernameError ? true : undefined}
              aria-describedby={
                usernameError ? 'talent-username-error' : 'talent-username-hint'
              }
              className={`${fieldClass} mt-0 flex-1`}
              placeholder="e.g. maya-lin"
              autoComplete="username"
            />
            <button
              type="submit"
              disabled={savingUsername}
              className={`inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-semibold text-canvas transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
            >
              {savingUsername ? 'Saving...' : 'Save username'}
            </button>
          </div>
          {usernameError ? (
            <p
              id="talent-username-error"
              role="alert"
              aria-live="polite"
              className="mt-1 text-sm text-error"
            >
              {usernameError}
            </p>
          ) : (
            <p id="talent-username-hint" className="mt-1 text-xs text-ink-muted">
              3–30 characters: lowercase letters, numbers, hyphens, and underscores.
            </p>
          )}
        </form>

        <div className="mt-5 border-t border-hairline pt-5">
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={isPublic}
              disabled={savingVisibility}
              onChange={() => void handleToggleVisibility()}
              className="mt-0.5 h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong"
            />
            <span>
              <span className="block font-medium">Publish my talent profile</span>
              <span className="mt-0.5 block text-xs text-ink-muted">
                When enabled, anyone with the link can view your headline, bio,
                skills, projects, and endorsements. Contact details stay private.
              </span>
            </span>
          </label>

          {username ? (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href={`/talent/${encodeURIComponent(username)}`}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border border-hairline bg-surface-2 px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-hairline ${focusRing}`}
              >
                View public profile
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="text-xs text-ink-muted">
                {isPublic
                  ? 'Your profile is live.'
                  : 'Your profile is private until you publish it.'}
              </span>
            </div>
          ) : (
            <p className="mt-4 text-xs text-ink-muted">
              Save a username to get a shareable public profile link.
            </p>
          )}
        </div>
      </div>

      <ProjectGalleryEditor
        initialProjects={projects}
        onSave={handleSaveProjects}
        saving={savingProjects}
      />
    </section>
  )
}
