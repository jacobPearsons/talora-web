'use client'

import { Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Eye, EyeOff, Search, Users, X } from 'lucide-react'
import { Alert, Button, EmptyState, Skeleton, focusRing } from '@/components/ui'
import { MemberCard } from '@/components/community/MemberCard'
import {
  fetchCommunityMembers,
  fetchMyCommunityProfile,
  updateMyCommunityProfile,
} from '@/features/community/api'
import { useAuth } from '@/lib/auth-provider'

function MembersDirectoryContent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const urlQ = searchParams?.get('q') || ''
  const urlMentorship = searchParams?.get('mentorship') === 'true'

  const { user } = useAuth()
  const isSeeker = user?.role === 'seeker'

  // Filters state
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [prevUrlFilters, setPrevUrlFilters] = useState({ q: urlQ, mentorship: urlMentorship })
  const [searchQuery, setSearchQuery] = useState(urlQ)
  const [mentorshipOnly, setMentorshipOnly] = useState(urlMentorship)

  // Synchronize state if URL params change externally
  if (prevUrlFilters.q !== urlQ || prevUrlFilters.mentorship !== urlMentorship) {
    setPrevUrlFilters({ q: urlQ, mentorship: urlMentorship })
    setSearchQuery(urlQ)
    setMentorshipOnly(urlMentorship)
  }

  // Synchronize filter changes to URL
  const updateUrlFilters = useCallback(
    (nextQ: string, nextMentorship: boolean) => {
      const params = new URLSearchParams()
      if (nextQ.trim()) params.set('q', nextQ.trim())
      if (nextMentorship) params.set('mentorship', 'true')
      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router],
  )

  const handleSearchChange = (val: string) => {
    setSearchQuery(val)
    updateUrlFilters(val, mentorshipOnly)
  }

  const handleMentorshipChange = (val: boolean) => {
    setMentorshipOnly(val)
    updateUrlFilters(searchQuery, val)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    updateUrlFilters('', mentorshipOnly)
    searchInputRef.current?.focus()
  }

  const handleClearMentorship = () => {
    setMentorshipOnly(false)
    updateUrlFilters(searchQuery, false)
  }

  const handleClearAll = () => {
    setSearchQuery('')
    setMentorshipOnly(false)
    updateUrlFilters('', false)
  }

  // Logged-in seeker profile & directory visibility state
  const [togglingVisibility, setTogglingVisibility] = useState(false)
  const [visibilityBannerNotice, setVisibilityBannerNotice] = useState<string | null>(null)

  const {
    data: membersData,
    isLoading: loading,
    error: membersError,
    refetch: loadMembers,
  } = useQuery({
    queryKey: ['community', 'members'],
    queryFn: () => fetchCommunityMembers(),
  })
  const members = useMemo(() => membersData || [], [membersData])
  const error = membersError
    ? 'Failed to load community members. Please check your connection and try again.'
    : null

  const {
    data: myProfileData,
    isLoading: loadingMyProfile,
    refetch: refetchMyProfile,
  } = useQuery({
    queryKey: ['community', 'members', 'me'],
    queryFn: () => fetchMyCommunityProfile(),
    enabled: isSeeker,
  })
  const myProfile = myProfileData ?? null

  async function handleToggleVisibility() {
    if (!myProfile && !isSeeker) return
    const currentIsPublic = Boolean(myProfile?.isPublic)
    const nextIsPublic = !currentIsPublic

    setTogglingVisibility(true)
    setVisibilityBannerNotice(null)
    try {
      await updateMyCommunityProfile({ isPublic: nextIsPublic })
      await Promise.all([refetchMyProfile(), loadMembers()])
      setVisibilityBannerNotice(
        nextIsPublic
          ? 'Your profile is now visible in the community directory.'
          : 'Your profile has been hidden from the community directory.',
      )
    } catch {
      setVisibilityBannerNotice('Failed to update directory visibility. Please try again.')
    } finally {
      setTogglingVisibility(false)
    }
  }

  // Filter members client-side by search query (name, headline, skills) and mentorship
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      if (mentorshipOnly && !member.availableForMentorship) {
        return false
      }
      if (!searchQuery.trim()) {
        return true
      }
      const q = searchQuery.toLowerCase().trim()
      const name = (member.name || member.user?.name || '').toLowerCase()
      const headline = (member.headline || member.user?.headline || '').toLowerCase()
      const bio = (member.bio || '').toLowerCase()
      const location = (member.location || member.user?.location || '').toLowerCase()
      const skills = (member.skills || []).map((s) => s.toLowerCase())

      return (
        name.includes(q) ||
        headline.includes(q) ||
        bio.includes(q) ||
        location.includes(q) ||
        skills.some((skill) => skill.includes(q))
      )
    })
  }, [members, mentorshipOnly, searchQuery])

  const hasActiveFilters = Boolean(searchQuery.trim() || mentorshipOnly)

  return (
    <div className="space-y-8">
      {/* Logged-in Seeker Visibility Banner */}
      {isSeeker && (
        <section aria-label="Directory profile visibility">
          {loadingMyProfile ? (
            <div className="rounded-lg border border-hairline bg-surface-1 p-4">
              <Skeleton className="h-6 w-72" />
            </div>
          ) : (
            <div
              data-testid="profile-visibility-banner"
              className={[
                'flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between',
                myProfile?.isPublic
                  ? 'border-trust/30 bg-trust/10'
                  : 'border-hairline bg-surface-1',
              ].join(' ')}
            >
              <div className="flex items-center gap-3">
                <div
                  className={[
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                    myProfile?.isPublic ? 'bg-trust/20 text-trust' : 'bg-surface-2 text-ink-muted',
                  ].join(' ')}
                >
                  {myProfile?.isPublic ? (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {myProfile?.isPublic
                      ? 'Your profile is public in the community directory'
                      : 'Your profile is private/hidden'}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {myProfile?.isPublic
                      ? 'Other members can discover your background, skills, and mentorship availability.'
                      : 'You are currently hidden from public directory searches. Toggle to join.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Button
                  variant={myProfile?.isPublic ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={handleToggleVisibility}
                  disabled={togglingVisibility}
                  aria-label="Toggle profile directory visibility"
                >
                  {togglingVisibility
                    ? 'Updating...'
                    : myProfile?.isPublic
                      ? 'Make Profile Private'
                      : 'Make Profile Public'}
                </Button>
              </div>
            </div>
          )}

          {visibilityBannerNotice && (
            <p className="mt-2 text-xs text-ink-muted">{visibilityBannerNotice}</p>
          )}
        </section>
      )}

      {/* Filter and Search Controls */}
      <section
        aria-label="Directory filters"
        className="flex flex-col gap-4 rounded-lg border border-hairline bg-surface-1 p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name, headline, or skills..."
            aria-label="Search members"
            className="h-11 w-full rounded-md border border-hairline bg-canvas py-2 pl-9 pr-12 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className={`absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-surface-2 hover:text-ink ${focusRing}`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={mentorshipOnly}
              onChange={(e) => handleMentorshipChange(e.target.checked)}
              className="h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong"
            />
            <span>Available for Mentorship</span>
          </label>
        </div>
      </section>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
          <span className="text-xs font-medium text-ink-muted">Active filters:</span>
          {searchQuery.trim() && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-2 px-2.5 py-1 text-xs text-ink">
              <span>Query: &quot;{searchQuery.trim()}&quot;</span>
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Remove search filter"
                className="rounded-full p-0.5 text-ink-muted hover:bg-surface-1 hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-strong"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}
          {mentorshipOnly && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-2 px-2.5 py-1 text-xs text-ink">
              <span>Mentorship Only</span>
              <button
                type="button"
                onClick={handleClearMentorship}
                aria-label="Remove mentorship filter"
                className="rounded-full p-0.5 text-ink-muted hover:bg-surface-1 hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-strong"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}
          <button
            type="button"
            onClick={handleClearAll}
            className="text-xs font-medium text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-strong rounded"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Content: Loading, Error, Empty, or Member Grid */}
      {loading && members.length === 0 ? (
        <div
          data-testid="members-skeleton"
          aria-label="Loading members"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="space-y-4 rounded-lg border border-hairline bg-surface-1 p-6"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-14 w-14 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
              <Skeleton className="h-4 w-full" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-16" />
              </div>
              <div className="flex justify-between border-t border-hairline pt-4">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <Alert variant="error" title="Unable to load members">
          <p>{error}</p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={() => loadMembers()}>
              Try again
            </Button>
          </div>
        </Alert>
      ) : filteredMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members found"
          description={
            searchQuery || mentorshipOnly
              ? 'No community members match your current filters. Try clearing your search or filters.'
              : 'The member directory is currently empty. Check back soon as more verified talent join.'
          }
          action={
            searchQuery || mentorshipOnly ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleClearAll}
              >
                Reset filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-ink-muted" aria-live="polite">
            <span>
              Showing {filteredMembers.length} {filteredMembers.length === 1 ? 'member' : 'members'}
            </span>
            {(searchQuery || mentorshipOnly) && (
              <button
                type="button"
                onClick={handleClearAll}
                className={`inline-flex min-h-11 items-center rounded px-2 text-accent-strong hover:underline ${focusRing}`}
              >
                Clear all filters
              </button>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMembers.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function MembersDirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12">
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <MembersDirectoryContent />
    </Suspense>
  )
}
