'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Globe,
  HeartHandshake,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Users,
} from 'lucide-react'
import {
  Alert,
  Badge,
  Breadcrumbs,
  Button,
  EmptyState,
  SafeImage,
  Skeleton,
  focusRing,
} from '@/components/ui'
import { GithubIcon, LinkedinIcon } from '@/components/community/SocialIcons'
import { safeExternalHref } from '@/lib/images'
import { MentorshipRequestModal } from '@/components/community/MentorshipRequestModal'
import { endorseSkill, fetchMemberProfile } from '@/features/community/api'
import type { MentorUser } from '@/features/community/types'
import { useAuth } from '@/lib/auth-provider'

export default function MemberDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = typeof params?.id === 'string' ? params.id : ''
  const { user } = useAuth()

  const [isMentorshipModalOpen, setIsMentorshipModalOpen] = useState(false)
  const [mentorshipRequested, setMentorshipRequested] = useState(false)
  const [endorsingSkill, setEndorsingSkill] = useState<string | null>(null)
  const [endorsedSkillsLocal, setEndorsedSkillsLocal] = useState<Record<string, boolean>>({})
  const [endorseFeedback, setEndorseFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const {
    data: member,
    isLoading: loading,
    error: queryError,
    refetch: loadMember,
  } = useQuery({
    queryKey: ['community', 'members', id],
    queryFn: () => fetchMemberProfile(id),
    enabled: Boolean(id),
  })
  const error = queryError
    ? 'We could not find this community member or the profile is private.'
    : null

  const name = member?.name || member?.user?.name || 'Community Member'
  const headline = member?.headline || member?.user?.headline || null
  const location = member?.location || member?.user?.location || null
  const username = member?.user?.username || null
  const avatarUrl = member?.user?.avatarUrl
  const initial = (name.trim().charAt(0) || 'M').toUpperCase()
  const skills = useMemo(() => member?.skills || [], [member?.skills])
  const projects = member?.projects || []
  const endorsementsSummary = member?.endorsementsSummary || []
  const activityStats = member?.activityStats ?? {
    forumContributions: 0,
    eventsAttended: 0,
    mentorshipSessions: 0,
  }
  const isSelf = Boolean(user && member && user.id === member.userId)

  const mentorTarget: MentorUser | null = useMemo(() => {
    if (!member) return null
    return {
      id: member.userId || member.id,
      name,
      headline,
      bio: member.bio || null,
      location,
      avatarUrl: avatarUrl || null,
      skills,
      availableForMentorship: Boolean(member.availableForMentorship),
    }
  }, [member, name, headline, location, avatarUrl, skills])

  async function handleEndorse(skill: string) {
    if (!member) return
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/community/members/${id}`)}`)
      return
    }
    if (isSelf) return

    setEndorsingSkill(skill)
    setEndorseFeedback(null)
    try {
      await endorseSkill(member.id, { skillName: skill })
      setEndorsedSkillsLocal((prev) => ({ ...prev, [skill.toLowerCase()]: true }))
      await loadMember()
      setEndorseFeedback({
        type: 'success',
        message: `You endorsed ${name} for ${skill}.`,
      })
    } catch (err: unknown) {
      setEndorseFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to submit skill endorsement.',
      })
    } finally {
      setEndorsingSkill(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Community', href: '/community' },
          { label: 'Members', href: '/community/members' },
          { label: name },
        ]}
      />

      {/* Back to Directory Link */}
      <div>
        <Link
          href="/community/members"
          className={`inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-medium text-ink-muted transition-colors hover:text-ink ${focusRing}`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to directory</span>
        </Link>
      </div>

      {/* Loading state */}
      {loading ? (
        <div data-testid="member-detail-loading" className="space-y-6">
          <div className="rounded-lg border border-hairline bg-surface-1 p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="space-y-3">
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-4 w-64" />
                <Skeleton className="h-4 w-36" />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-hairline bg-surface-1 p-8 space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      ) : error ? (
        <Alert variant="error" title="Member profile unavailable">
          <p>{error}</p>
          <div className="mt-4 flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => loadMember()}>
              Try again
            </Button>
            <Link
              href="/community/members"
              className={`inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-ink hover:underline ${focusRing}`}
            >
              Return to directory
            </Link>
          </div>
        </Alert>
      ) : !member ? (
        <EmptyState
          icon={Users}
          title="Member not found"
          description="This member profile could not be found or is not currently public in the directory."
          action={
            <Link
              href="/community/members"
              className={`inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-medium text-canvas hover:bg-ink/90 ${focusRing}`}
            >
              Back to directory
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Member Card Header */}
          <div className="rounded-xl border border-hairline bg-surface-1 p-6 md:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <SafeImage
                  src={avatarUrl}
                  alt=""
                  width={96}
                  height={96}
                  className="h-24 w-24 shrink-0 rounded-full border border-hairline object-cover"
                  fallback={
                    <div
                      aria-hidden="true"
                      className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-accent-strong text-3xl font-bold text-canvas shadow-xs"
                    >
                      {initial}
                    </div>
                  }
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-2xl font-bold text-ink md:text-3xl">{name}</h1>
                    <span className="inline-flex items-center gap-1 rounded-pill bg-trust/10 px-2.5 py-0.5 text-xs font-medium text-trust">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Verified Member</span>
                    </span>
                    {member.availableForMentorship && (
                      <Badge variant="trust">Available for Mentorship</Badge>
                    )}
                  </div>
                  {headline && (
                    <p className="mt-1 text-base text-ink-muted md:text-lg">{headline}</p>
                  )}
                  {location && (
                    <div className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted">
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{location}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions & Mentorship Button */}
              <div className="flex flex-wrap items-center gap-3">
                {username && (
                  <Link
                    href={`/talent/${encodeURIComponent(username)}`}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border border-hairline bg-surface-2 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-hairline ${focusRing}`}
                  >
                    <span>View Public Portfolio</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}

                {member.availableForMentorship && !isSelf && (
                  <div>
                    {mentorshipRequested ? (
                      <div className="inline-flex min-h-11 items-center gap-2 rounded-md bg-trust/10 px-4 py-2 text-sm font-medium text-trust">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Mentorship request sent!</span>
                      </div>
                    ) : (
                      <Button
                        variant="accent"
                        size="md"
                        onClick={() => setIsMentorshipModalOpen(true)}
                        className="inline-flex items-center gap-2"
                      >
                        <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                        <span>Request Mentorship</span>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Social / Contact links */}
            {(safeExternalHref(member.githubUrl) ||
              safeExternalHref(member.linkedinUrl) ||
              safeExternalHref(member.websiteUrl)) && (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-hairline pt-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Connect:
                </span>
                {safeExternalHref(member.githubUrl) && (
                  <a
                    href={safeExternalHref(member.githubUrl) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border border-hairline bg-surface-2 px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-hairline ${focusRing}`}
                  >
                    <GithubIcon className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                  </a>
                )}
                {safeExternalHref(member.linkedinUrl) && (
                  <a
                    href={safeExternalHref(member.linkedinUrl) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border border-hairline bg-surface-2 px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-hairline ${focusRing}`}
                  >
                    <LinkedinIcon className="h-3.5 w-3.5" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {safeExternalHref(member.websiteUrl) && (
                  <a
                    href={safeExternalHref(member.websiteUrl) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border border-hairline bg-surface-2 px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-hairline ${focusRing}`}
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Website</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Full Bio */}
          <section
            aria-labelledby="member-bio-heading"
            className="rounded-xl border border-hairline bg-surface-1 p-6 md:p-8"
          >
            <h2
              id="member-bio-heading"
              className="text-lg font-semibold tracking-tight text-ink"
            >
              About
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
              {member.bio || 'No biography provided yet.'}
            </p>
          </section>

          {/* Skills & Real Peer Endorsements Showcase */}
          {skills.length > 0 && (
            <section
              aria-labelledby="member-skills-heading"
              className="rounded-xl border border-hairline bg-surface-1 p-6 md:p-8 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="member-skills-heading"
                  className="text-lg font-semibold tracking-tight text-ink"
                >
                  Skills & Endorsements
                </h2>
                <span className="flex items-center gap-1 text-xs text-ink-muted">
                  <Sparkles className="h-3.5 w-3.5 text-accent-strong" aria-hidden="true" />
                  <span>Peer-verified competencies</span>
                </span>
              </div>

              {endorseFeedback && (
                <Alert variant={endorseFeedback.type === 'success' ? 'success' : 'error'}>
                  {endorseFeedback.message}
                </Alert>
              )}

              <div className="flex flex-wrap gap-3">
                {skills.map((skill) => {
                  const summary = endorsementsSummary.find(
                    (e) => e.skillName.toLowerCase() === skill.toLowerCase(),
                  )
                  const isLocallyEndorsed = Boolean(endorsedSkillsLocal[skill.toLowerCase()])
                  const viewerEndorsed = Boolean(summary?.viewerHasEndorsed || isLocallyEndorsed)
                  const count = summary?.count ?? (isLocallyEndorsed ? 1 : 0)
                  const isPending = endorsingSkill === skill

                  return (
                    <div
                      key={skill}
                      className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface-2 pl-3.5 pr-1.5 py-1 text-xs font-medium text-ink"
                    >
                      <span>{skill}</span>
                      <span
                        aria-label={`${count} ${count === 1 ? 'endorsement' : 'endorsements'} for ${skill}`}
                        className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-strong/15 px-1.5 text-[11px] font-semibold text-accent-strong"
                      >
                        {count}
                      </span>

                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => handleEndorse(skill)}
                          disabled={viewerEndorsed || isPending}
                          aria-label={
                            viewerEndorsed ? `Endorsed ${skill}` : `Endorse ${skill}`
                          }
                          aria-pressed={viewerEndorsed}
                          className={`inline-flex min-h-11 items-center gap-1 rounded-md px-2.5 text-xs font-semibold transition-colors ${focusRing} ${
                            viewerEndorsed
                              ? 'text-trust cursor-default'
                              : 'text-ink-muted hover:bg-surface-1 hover:text-ink'
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isPending ? 'Saving...' : viewerEndorsed ? 'Endorsed' : 'Endorse'}</span>
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Portfolio Projects Showcase */}
          {projects.length > 0 && (
            <section
              aria-labelledby="member-projects-heading"
              className="rounded-xl border border-hairline bg-surface-1 p-6 md:p-8 space-y-4"
            >
              <div className="flex items-center gap-2">
                <FolderGit2 className="h-5 w-5 text-accent-strong" aria-hidden="true" />
                <h2
                  id="member-projects-heading"
                  className="text-lg font-semibold tracking-tight text-ink"
                >
                  Portfolio Projects
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {projects.map((proj, idx) => (
                  <article
                    key={proj.id || proj.title || idx}
                    className="flex flex-col justify-between rounded-lg border border-hairline bg-surface-2 p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-semibold text-ink">{proj.title}</h3>
                        {proj.featured && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-strong">
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Featured</span>
                          </span>
                        )}
                      </div>
                      {proj.description && (
                        <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                          {proj.description}
                        </p>
                      )}
                      {proj.tags && proj.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {proj.tags.map((tag) => (
                            <Badge key={tag} variant="neutral" size="sm">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {(safeExternalHref(proj.url) || safeExternalHref(proj.repoUrl)) && (
                      <div className="mt-4 flex flex-wrap gap-2 pt-3 border-t border-hairline">
                        {safeExternalHref(proj.url) && (
                          <a
                            href={safeExternalHref(proj.url) ?? undefined}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-canvas ${focusRing}`}
                          >
                            <span>View project</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        {safeExternalHref(proj.repoUrl) && (
                          <a
                            href={safeExternalHref(proj.repoUrl) ?? undefined}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-canvas ${focusRing}`}
                          >
                            <span>Repository</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Real Community Contributions & Engagement Summary */}
          <section
            aria-labelledby="member-activity-heading"
            className="rounded-xl border border-hairline bg-surface-1 p-6 md:p-8"
          >
            <h2
              id="member-activity-heading"
              className="text-lg font-semibold tracking-tight text-ink"
            >
              Community Activity
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-md border border-hairline bg-surface-2 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                  <MessageSquare className="h-4 w-4 text-accent-strong" aria-hidden="true" />
                  <span>Forum Contributions</span>
                </div>
                <p className="mt-2 text-2xl font-bold text-ink">
                  {activityStats.forumContributions}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">Discussions & solutions</p>
              </div>
              <div className="rounded-md border border-hairline bg-surface-2 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                  <Calendar className="h-4 w-4 text-trust" aria-hidden="true" />
                  <span>Events Attended</span>
                </div>
                <p className="mt-2 text-2xl font-bold text-ink">
                  {activityStats.eventsAttended}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">Tech talks & roundtables</p>
              </div>
              <div className="rounded-md border border-hairline bg-surface-2 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                  <HeartHandshake className="h-4 w-4 text-accent-strong" aria-hidden="true" />
                  <span>Mentorship Sessions</span>
                </div>
                <p className="mt-2 text-2xl font-bold text-ink">
                  {activityStats.mentorshipSessions}
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">Verified matches & pairings</p>
              </div>
            </div>
          </section>

          {/* Mentorship Request Modal */}
          {mentorTarget && (
            <MentorshipRequestModal
              isOpen={isMentorshipModalOpen}
              mentor={mentorTarget}
              onClose={() => setIsMentorshipModalOpen(false)}
              onSuccess={() => {
                setIsMentorshipModalOpen(false)
                setMentorshipRequested(true)
              }}
            />
          )}
        </div>
      )}
    </div>
  )
}
