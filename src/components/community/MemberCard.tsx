import Link from 'next/link'
import { Globe, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { SafeImage } from '@/components/ui/SafeImage'
import { focusRing } from '@/components/ui/styles'
import { safeExternalHref } from '@/lib/images'
import { GithubIcon, LinkedinIcon } from './SocialIcons'
import type { MemberProfile } from '@/features/community/types'

export interface MemberCardProps {
  member: MemberProfile
  className?: string
}

export function MemberCard({ member, className }: MemberCardProps) {
  const name = member.name || member.user?.name || 'Community Member'
  const headline = member.headline || member.user?.headline || null
  const location = member.location || member.user?.location || null
  const avatarUrl = member.user?.avatarUrl
  const initial = (name.trim().charAt(0) || 'M').toUpperCase()

  const safeGithubUrl = safeExternalHref(member.githubUrl)
  const safeLinkedinUrl = safeExternalHref(member.linkedinUrl)
  const safeWebsiteUrl = safeExternalHref(member.websiteUrl)

  const skills = member.skills || []
  const displayedSkills = skills.slice(0, 5)
  const remainingSkills = Math.max(0, skills.length - 5)

  return (
    <article
      data-testid={`member-card-${member.id}`}
      className={[
        'flex flex-col justify-between rounded-lg border border-hairline bg-surface-1 p-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-accent-strong/40 hover:shadow-short motion-reduce:transform-none',
        className ?? '',
      ]
        .join(' ')
        .trim()}
    >
      <div>
        {/* Header with avatar, details, and mentorship badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <SafeImage
              src={avatarUrl}
              alt=""
              width={56}
              height={56}
              className="h-14 w-14 shrink-0 rounded-full border border-hairline object-cover"
              fallback={
                <div
                  aria-hidden="true"
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent-strong text-xl font-bold text-canvas shadow-xs"
                >
                  {initial}
                </div>
              }
            />
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-ink">{name}</h2>
              {headline && (
                <p className="line-clamp-2 text-sm text-ink-muted">{headline}</p>
              )}
              {location && (
                <div className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{location}</span>
                </div>
              )}
            </div>
          </div>

          {member.availableForMentorship && (
            <Badge variant="trust" className="shrink-0">
              Available for Mentorship
            </Badge>
          )}
        </div>

        {/* Skills */}
        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
            {displayedSkills.map((skill) => (
              <Badge key={skill} variant="neutral">
                {skill}
              </Badge>
            ))}
            {remainingSkills > 0 && (
              <Badge variant="neutral">+{remainingSkills} more</Badge>
            )}
          </div>
        )}
      </div>

      {/* Footer with social links and View Profile */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
        <div className="flex items-center gap-1">
          {safeGithubUrl && (
            <a
              href={safeGithubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${name}'s GitHub`}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink ${focusRing}`}
            >
              <GithubIcon className="h-4 w-4" />
            </a>
          )}
          {safeLinkedinUrl && (
            <a
              href={safeLinkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${name}'s LinkedIn`}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink ${focusRing}`}
            >
              <LinkedinIcon className="h-4 w-4" />
            </a>
          )}
          {safeWebsiteUrl && (
            <a
              href={safeWebsiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${name}'s Website`}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink ${focusRing}`}
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>

        <Link
          href={`/community/members/${member.id}`}
          className={`inline-flex min-h-11 items-center justify-center rounded-md border border-hairline bg-surface-2 px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-surface-1 ${focusRing}`}
        >
          View Profile
        </Link>
      </div>
    </article>
  )
}
