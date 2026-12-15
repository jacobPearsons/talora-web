'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import {
  BookOpen,
  ChevronDown,
  Globe,
  HeartHandshake,
  MapPin,
  Search,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  ModalLoadingFallback,
  SafeImage,
  Skeleton,
  focusRing,
} from '@/components/ui'
import { GithubIcon, LinkedinIcon } from '@/components/community/SocialIcons'
import { safeExternalHref } from '@/lib/images'
import { BRAND_ASSETS } from '@/brand'
import {
  communityMentorsQueryKey,
  fetchMentors,
  fetchMyCommunityProfile,
  myCommunityProfileQueryKey,
  updateMyCommunityProfile,
} from '@/features/community/api'
import { useAuth } from '@/lib/auth-provider'
import type { MentorUser } from '@/features/community/types'

const MentorshipRequestModal = dynamic(
  () => import('@/components/community/MentorshipRequestModal').then((mod) => mod.MentorshipRequestModal),
  { ssr: false, loading: () => <ModalLoadingFallback /> },
)

const COMMON_SKILLS = [
  'All',
  'TypeScript',
  'Go',
  'PostgreSQL',
  'System Design',
  'Kubernetes',
  'React',
  'Leadership',
]

const SENIORITY_LEVELS = [
  'All Levels',
  'Staff+ / Principal',
  'Engineering Management',
  'Founders',
]

const GUIDELINES = [
  {
    id: 'best-practices',
    title: 'Session best practices',
    content:
      'Keep initial chats to 30-45 minutes. Define 1-2 concrete technical questions beforehand, take structured notes, and follow up with tangible action steps within 48 hours.',
  },
  {
    id: 'prep-checklist',
    title: 'Preparation checklist',
    content:
      'Share relevant architecture diagrams, repository links, or RFC documents 24 hours prior. Test audio/video hardware in advance and prepare a 3-minute executive summary of your context.',
  },
  {
    id: 'code-of-conduct',
    title: 'Code of conduct & confidentiality',
    content:
      'Talora mentorship is founded on mutual professional respect and reciprocity. All architectural diagrams, compensation conversations, and private system metrics remain strictly confidential.',
  },
]

export default function MentorshipHubPage() {
  const { user } = useAuth()
  const isSeeker = user?.role === 'seeker'

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSkill, setSelectedSkill] = useState('All')
  const [selectedSeniority, setSelectedSeniority] = useState('All Levels')
  const [expandedGuideline, setExpandedGuideline] = useState<string | null>(null)
  const [requestTargetMentor, setRequestTargetMentor] = useState<MentorUser | null>(null)
  const [togglingMentorStatus, setTogglingMentorStatus] = useState(false)
  const [mentorToggleSuccessNotice, setMentorToggleSuccessNotice] = useState<string | null>(null)

  // Fetch mentors list
  const {
    data: mentorsData,
    isLoading: loadingMentors,
    error: mentorsError,
    refetch: refetchMentors,
  } = useQuery({
    queryKey: [...communityMentorsQueryKey],
    queryFn: () => fetchMentors({ limit: 50 }),
  })

  // Fetch current user's profile to see if they offer mentorship
  const {
    data: myProfile,
    refetch: refetchMyProfile,
  } = useQuery({
    queryKey: [...myCommunityProfileQueryKey],
    queryFn: () => fetchMyCommunityProfile(),
    enabled: Boolean(user),
  })

  const isCurrentUserMentor = Boolean(myProfile?.availableForMentorship)

  async function handleToggleMentorshipOffering() {
    setTogglingMentorStatus(true)
    setMentorToggleSuccessNotice(null)
    try {
      const nextStatus = !isCurrentUserMentor
      await updateMyCommunityProfile({
        availableForMentorship: nextStatus,
        isPublic: true, // ensure profile is discoverable in community
      })
      await Promise.all([refetchMyProfile(), refetchMentors()])
      setMentorToggleSuccessNotice(
        nextStatus
          ? 'You are now marked as available for mentorship in the community!'
          : 'You are no longer marked as available for mentorship.',
      )
    } catch {
      setMentorToggleSuccessNotice('Failed to update mentorship availability. Please try again.')
    } finally {
      setTogglingMentorStatus(false)
    }
  }

  const mentors = useMemo(() => mentorsData ?? [], [mentorsData])

  // Filter mentors by search, skill, and seniority level
  const filteredMentors = useMemo(() => {
    return mentors.filter((mentor) => {
      // Skill facet
      if (selectedSkill !== 'All') {
        const skills = mentor.memberProfile?.skills ?? []
        const hasSkill = skills.some(
          (s) => s.toLowerCase() === selectedSkill.toLowerCase(),
        )
        if (!hasSkill) return false
      }

      // Seniority facet
      if (selectedSeniority !== 'All Levels') {
        const headline = (mentor.headline || mentor.memberProfile?.headline || '').toLowerCase()
        const bio = (mentor.memberProfile?.bio || '').toLowerCase()
        const fullContext = `${headline} ${bio}`

        if (selectedSeniority === 'Staff+ / Principal') {
          const matches =
            fullContext.includes('principal') ||
            fullContext.includes('staff') ||
            fullContext.includes('fellow') ||
            fullContext.includes('architect') ||
            fullContext.includes('distinguished')
          if (!matches) return false
        } else if (selectedSeniority === 'Engineering Management') {
          const matches =
            fullContext.includes('manager') ||
            fullContext.includes('head of') ||
            fullContext.includes('director') ||
            fullContext.includes('vp') ||
            fullContext.includes('lead')
          if (!matches) return false
        } else if (selectedSeniority === 'Founders') {
          const matches =
            fullContext.includes('founder') ||
            fullContext.includes('co-founder') ||
            fullContext.includes('ceo') ||
            fullContext.includes('cto')
          if (!matches) return false
        }
      }

      // Search query
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase().trim()
      const name = mentor.name.toLowerCase()
      const headline = (mentor.headline || mentor.memberProfile?.headline || '').toLowerCase()
      const bio = (mentor.memberProfile?.bio || '').toLowerCase()
      const location = (mentor.location || '').toLowerCase()
      const skills = (mentor.memberProfile?.skills || []).map((s) => s.toLowerCase())

      return (
        name.includes(q) ||
        headline.includes(q) ||
        bio.includes(q) ||
        location.includes(q) ||
        skills.some((s) => s.includes(q))
      )
    })
  }, [mentors, searchQuery, selectedSkill, selectedSeniority])

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-hairline bg-surface-1 p-6 md:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
                1-on-1 Mentorship Hub
              </h2>
              <Badge variant="accent">
                Community
              </Badge>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">
              Accelerate your engineering craft and career trajectory. Connect with verified senior
              engineers, staff architects, and leaders for dedicated 1-on-1 guidance, architecture
              reviews, and tactical career growth.
            </p>
            {user && isSeeker && (
              <div className="pt-2">
                <Link
                  href="/dashboard/mentorship"
                  className={`inline-flex min-h-11 items-center justify-center rounded-md border border-hairline bg-canvas px-4 py-2 text-sm font-medium text-ink hover:bg-surface-2 ${focusRing}`}
                >
                  My Mentorship Matches &rarr;
                </Link>
              </div>
            )}
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-hairline bg-surface-2 shadow-sm">
              <Image
                src={BRAND_ASSETS.mentorshipSalon.src}
                alt={BRAND_ASSETS.mentorshipSalon.alt}
                width={BRAND_ASSETS.mentorshipSalon.width}
                height={BRAND_ASSETS.mentorshipSalon.height}
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mentorship Guidance Accordion */}
      <section
        aria-label="Mentorship etiquette and preparation guidelines"
        className="rounded-xl border border-hairline bg-surface-1 p-5 shadow-xs"
      >
        <div className="flex items-center gap-2 border-b border-hairline pb-3">
          <BookOpen className="h-4 w-4 text-accent-strong" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-ink">Mentorship Etiquette & Preparation Guide</h2>
        </div>

        <div className="divide-y divide-hairline">
          {GUIDELINES.map((item) => {
            const isExpanded = expandedGuideline === item.id
            return (
              <div key={item.id} className="py-1.5">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`guideline-panel-${item.id}`}
                  onClick={() => setExpandedGuideline(isExpanded ? null : item.id)}
                  className={`flex min-h-11 w-full items-center justify-between rounded-sm px-1 text-left text-xs font-semibold text-ink transition-colors hover:text-accent-strong ${focusRing}`}
                >
                  <span>{item.title}</span>
                  <ChevronDown
                    className={[
                      'h-4 w-4 text-ink-muted transition-transform duration-200',
                      isExpanded ? 'rotate-180 text-accent-strong' : '',
                    ].join(' ')}
                    aria-hidden="true"
                  />
                </button>
                {isExpanded && (
                  <div
                    id={`guideline-panel-${item.id}`}
                    className="mt-2 text-xs leading-relaxed text-ink-muted pl-1"
                  >
                    {item.content}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Mentor Offering Banner for Logged-in Seekers */}
      {user && (
        <div className="rounded-xl border border-hairline bg-surface-1 p-5 shadow-xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div
                className={[
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                  isCurrentUserMentor
                    ? 'bg-trust/10 text-trust'
                    : 'bg-surface-2 text-ink-muted',
                ].join(' ')}
              >
                {isCurrentUserMentor ? (
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <UserPlus className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  {isCurrentUserMentor
                    ? 'You are currently offering mentorship'
                    : 'Give back to the community: Become a mentor'}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted max-w-xl">
                  {isCurrentUserMentor
                    ? 'Fellow community members can view your profile and request 1-on-1 advice. You can pause availability at any time.'
                    : 'Share your hard-won experience with rising engineers. Volunteer for occasional coffee chats or structured monthly guidance.'}
                </p>
              </div>
            </div>

            <Button
              variant={isCurrentUserMentor ? 'ghost' : 'primary'}
              size="sm"
              onClick={handleToggleMentorshipOffering}
              disabled={togglingMentorStatus}
              className="shrink-0"
            >
              {togglingMentorStatus
                ? 'Updating...'
                : isCurrentUserMentor
                  ? 'Pause Mentoring'
                  : 'Offer Mentorship'}
            </Button>
          </div>

          {mentorToggleSuccessNotice && (
            <div className="mt-3">
              <Alert variant="info">{mentorToggleSuccessNotice}</Alert>
            </div>
          )}
        </div>
      )}

      {/* Search and Filters Facets */}
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search mentors"
            placeholder="Search mentors by name, role, or background..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`h-11 w-full rounded-md border border-hairline bg-surface-1 py-2.5 pl-10 pr-12 text-sm text-ink placeholder:text-ink-muted ${focusRing}`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className={`absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-surface-2 hover:text-ink ${focusRing}`}
              aria-label="Clear search"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Seniority Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Seniority level filters">
          <span className="text-xs font-medium text-ink-muted mr-1">Seniority:</span>
          {SENIORITY_LEVELS.map((level) => {
            const isSelected = selectedSeniority === level
            return (
              <button
                key={level}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedSeniority(level)}
                className={[
                  'inline-flex min-h-11 items-center rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                  focusRing,
                  isSelected
                    ? 'bg-ink text-canvas font-semibold'
                    : 'border border-hairline bg-surface-1 text-ink-muted hover:bg-surface-2 hover:text-ink',
                ].join(' ')}
              >
                {level}
              </button>
            )
          })}
        </div>

        {/* Skill Pills */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Skill filters">
          <span className="text-xs font-medium text-ink-muted mr-1">Skills:</span>
          {COMMON_SKILLS.map((skill) => {
            const isSelected = selectedSkill === skill
            return (
              <button
                key={skill}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedSkill(skill)}
                className={[
                  'inline-flex min-h-11 items-center rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                  focusRing,
                  isSelected
                    ? 'bg-ink text-canvas font-semibold'
                    : 'border border-hairline bg-surface-1 text-ink-muted hover:bg-surface-2 hover:text-ink',
                ].join(' ')}
              >
                {skill}
              </button>
            )
          })}
        </div>
      </div>

      <p aria-live="polite" className="text-xs text-ink-muted">
        Showing {filteredMentors.length} {filteredMentors.length === 1 ? 'mentor' : 'mentors'}
      </p>

      {/* Mentors Grid / Canonical States */}
      {loadingMentors ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-hairline bg-surface-1 p-6 space-y-4">
              <div className="flex items-center gap-4">
                <Skeleton className="h-14 w-14 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
              <Skeleton className="h-16 w-full" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-9 w-full rounded-md" />
            </div>
          ))}
        </div>
      ) : mentorsError ? (
        <Alert variant="error">
          <div className="flex flex-col gap-2">
            <span>Failed to load available mentors. Please check your connection.</span>
            <div>
              <Button size="sm" variant="ghost" onClick={() => refetchMentors()}>
                Try again
              </Button>
            </div>
          </div>
        </Alert>
      ) : filteredMentors.length === 0 ? (
        <EmptyState
          icon={HeartHandshake}
          title="No mentors found"
          description={
            searchQuery || selectedSkill !== 'All' || selectedSeniority !== 'All Levels'
              ? 'Try adjusting your search terms, seniority facets, or skill filters.'
              : 'There are currently no mentors matching your criteria. Check back soon or consider becoming a mentor yourself!'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {filteredMentors.map((mentor) => {
            const isSelf = user?.id === mentor.id
            const profile = mentor.memberProfile
            const skills = profile?.skills ?? []
            const headline = mentor.headline || profile?.headline || 'Senior Software Practitioner'
            const bio = profile?.bio || ''

            return (
              <div
                key={mentor.id}
                className="flex flex-col justify-between rounded-xl border border-hairline bg-surface-1 p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="space-y-4">
                  {/* Header: Avatar, Name, Location */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <SafeImage
                        src={mentor.avatarUrl}
                        alt=""
                        width={48}
                        height={48}
                        className="h-12 w-12 shrink-0 rounded-full border border-hairline object-cover"
                        fallback={
                          <div
                            aria-hidden="true"
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent-strong text-base font-bold"
                          >
                            {mentor.name
                              .split(' ')
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </div>
                        }
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-ink">{mentor.name}</h3>
                          {isSelf && (
                            <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-muted line-clamp-1">{headline}</p>
                        {mentor.location && (
                          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{mentor.location}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <Badge variant="trust">
                      <Sparkles className="mr-1 h-3 w-3" />
                      Mentor
                    </Badge>
                  </div>

                  {/* Bio */}
                  {bio && (
                    <p className="text-xs text-ink-muted line-clamp-3 leading-relaxed">
                      {bio}
                    </p>
                  )}

                  {/* Topic Preview Chips */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                      Core Focus Topics:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {((mentor.mentorshipTopics && mentor.mentorshipTopics.length > 0
                        ? mentor.mentorshipTopics
                        : ['System Design', 'Architecture Review', 'Career Growth']
                      ) as string[]).map((topic: string) => (
                        <span
                          key={topic}
                          className="rounded-full bg-accent-strong/10 border border-accent-strong/20 px-2 py-0.5 text-[11px] font-medium text-accent-strong"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Skills tags */}
                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {skills.slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-ink-muted border border-hairline"
                        >
                          {skill}
                        </span>
                      ))}
                      {skills.length > 5 && (
                        <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                          +{skills.length - 5}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Social Links */}
                  {(safeExternalHref(profile?.githubUrl) ||
                    safeExternalHref(profile?.linkedinUrl) ||
                    safeExternalHref(profile?.websiteUrl)) && (
                    <div className="flex items-center gap-1 pt-1 text-ink-muted">
                      {safeExternalHref(profile?.githubUrl) && (
                        <a
                          href={safeExternalHref(profile?.githubUrl) ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-md hover:bg-surface-2 hover:text-ink transition-colors ${focusRing}`}
                          aria-label={`${mentor.name}'s GitHub`}
                        >
                          <GithubIcon className="h-4 w-4" />
                        </a>
                      )}
                      {safeExternalHref(profile?.linkedinUrl) && (
                        <a
                          href={safeExternalHref(profile?.linkedinUrl) ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-md hover:bg-surface-2 hover:text-ink transition-colors ${focusRing}`}
                          aria-label={`${mentor.name}'s LinkedIn`}
                        >
                          <LinkedinIcon className="h-4 w-4" />
                        </a>
                      )}
                      {safeExternalHref(profile?.websiteUrl) && (
                        <a
                          href={safeExternalHref(profile?.websiteUrl) ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-md hover:bg-surface-2 hover:text-ink transition-colors ${focusRing}`}
                          aria-label={`${mentor.name}'s website`}
                        >
                          <Globe className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <div className="flex flex-wrap items-center gap-2 pt-6">
                  {profile?.id && (
                    <Link
                      href={`/community/members/${profile.id}`}
                      aria-label={`View ${mentor.name}'s profile`}
                      className={`inline-flex min-h-11 items-center justify-center rounded-md border border-hairline bg-surface-2 px-3.5 py-2 text-xs font-medium text-ink hover:bg-hairline transition-colors ${focusRing}`}
                    >
                      View Profile
                    </Link>
                  )}
                  {isSelf ? (
                    <Button variant="ghost" size="sm" className="min-h-11 flex-1 text-xs text-ink-muted" disabled>
                      This is your mentor profile
                    </Button>
                  ) : user ? (
                    <Button
                      variant="primary"
                      size="sm"
                      className="min-h-11 flex-1"
                      onClick={() => setRequestTargetMentor(mentor)}
                    >
                      <HeartHandshake className="mr-1.5 h-4 w-4" />
                      Request Mentorship
                    </Button>
                  ) : (
                    <Link
                      href="/login?next=/community/mentorship"
                      className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-hairline bg-surface-2 px-4 py-2 text-xs font-medium text-ink hover:bg-surface-3 transition-colors ${focusRing}`}
                    >
                      Sign in to request mentorship
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Mentorship Request Modal */}
      {requestTargetMentor && (
        <MentorshipRequestModal
          isOpen
          mentor={requestTargetMentor}
          onClose={() => setRequestTargetMentor(null)}
          onSuccess={() => {
            setRequestTargetMentor(null)
            refetchMentors()
          }}
        />
      )}
    </div>
  )
}
