import Link from 'next/link'
import { ArrowLeft, Award, ExternalLink, Globe, MapPin } from 'lucide-react'
import { Badge, Container, SafeImage } from '@/components/ui'
import { safeExternalHref } from '@/lib/images'
import { focusRing } from '@/components/ui/styles'
import { GithubIcon, LinkedinIcon } from '@/components/community/SocialIcons'
import type {
  PortfolioProject,
  PublicTalentProfile,
  SkillEndorsementGroup,
} from '@/features/community/types'

interface TalentProfileViewProps {
  profile: PublicTalentProfile
}

function initials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())

  return parts.join('') || 'T'
}

function endorsementForSkill(
  endorsements: SkillEndorsementGroup[],
  skill: string,
): SkillEndorsementGroup | undefined {
  return endorsements.find(
    (endorsement) => endorsement.skillName.toLowerCase() === skill.toLowerCase(),
  )
}

function ProjectCard({ project }: { project: PortfolioProject }) {
  const safeUrl = safeExternalHref(project.url)
  const safeRepoUrl = safeExternalHref(project.repoUrl)
  const links = [
    safeUrl ? { href: safeUrl, label: 'View project' } : null,
    safeRepoUrl ? { href: safeRepoUrl, label: 'Repository' } : null,
  ].filter((link): link is { href: string; label: string } => link !== null)

  return (
    <article className="rounded-xl border border-hairline bg-surface-1 p-5 shadow-xs transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-accent-strong/40 hover:shadow-short motion-reduce:transform-none sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-ink">{project.title}</h3>
          {project.featured && (
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-accent-strong">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              Featured project
            </span>
          )}
        </div>
      </div>

      {project.description && (
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {project.description}
        </p>
      )}

      {project.tags && project.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <Badge key={tag} variant="neutral" size="sm">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {links.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border border-hairline bg-surface-2 px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-hairline ${focusRing}`}
            >
              {link.label}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </article>
  )
}

const socialLinkClass = `inline-flex h-11 w-11 items-center justify-center rounded-md border border-hairline bg-surface-2 text-ink-muted transition-colors hover:bg-hairline hover:text-ink ${focusRing}`

const primaryCta = `inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-ink/90 ${focusRing}`

const secondaryCta = `inline-flex min-h-11 items-center justify-center rounded-md border border-hairline bg-surface-2 px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-hairline ${focusRing}`

export function TalentProfileView({ profile }: TalentProfileViewProps) {
  const name = profile.name?.trim() || 'Talora Member'
  const skills = profile.skills ?? []
  const projects = profile.projects ?? []
  const endorsements = profile.endorsements ?? []

  const safeGithubUrl = safeExternalHref(profile.githubUrl)
  const safeLinkedinUrl = safeExternalHref(profile.linkedinUrl)
  const safeWebsiteUrl = safeExternalHref(profile.websiteUrl)

  const featuredProjects = projects.filter((project) => project.featured)
  const otherProjects = projects.filter((project) => !project.featured)
  const orderedProjects = [...featuredProjects, ...otherProjects]

  return (
    <div className="py-10 md:py-16">
      <Container width="reading">
        <Link
          href="/community/members"
          className={`inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-ink-muted transition-colors hover:text-ink ${focusRing}`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to community
        </Link>

        <header className="mt-6 overflow-hidden rounded-2xl border border-hairline bg-surface-1 shadow-xs">
          <div className="border-b border-hairline bg-surface-2 px-6 py-6 md:px-10 md:py-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <SafeImage
                  src={profile.avatarUrl}
                  alt=""
                  width={96}
                  height={96}
                  className="h-20 w-20 shrink-0 rounded-full border border-hairline object-cover md:h-24 md:w-24"
                  fallback={
                    <div
                      aria-hidden="true"
                      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-accent-strong text-2xl font-bold text-canvas shadow-xs md:h-24 md:w-24 md:text-3xl"
                    >
                      {initials(name)}
                    </div>
                  }
                />

                <div className="min-w-0">
                  <h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">
                    {name}
                  </h1>
                  {profile.username && (
                    <p className="mt-0.5 text-sm text-ink-muted">@{profile.username}</p>
                  )}
                  {profile.headline && (
                    <p className="mt-1 text-base text-accent-strong">{profile.headline}</p>
                  )}
                  {profile.location && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted">
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {profile.location}
                    </p>
                  )}
                </div>
              </div>

              {(safeGithubUrl || safeLinkedinUrl || safeWebsiteUrl) && (
                <div className="flex items-center gap-2">
                  {safeGithubUrl && (
                    <a
                      href={safeGithubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub profile"
                      className={socialLinkClass}
                    >
                      <GithubIcon className="h-5 w-5" />
                    </a>
                  )}
                  {safeLinkedinUrl && (
                    <a
                      href={safeLinkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn profile"
                      className={socialLinkClass}
                    >
                      <LinkedinIcon className="h-5 w-5" />
                    </a>
                  )}
                  {safeWebsiteUrl && (
                    <a
                      href={safeWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Personal website"
                      className={socialLinkClass}
                    >
                      <Globe className="h-5 w-5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-6 md:px-10 md:py-8">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              About
            </h2>
            {profile.bio ? (
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                {profile.bio}
              </p>
            ) : (
              <p className="mt-2 text-sm text-ink-muted">
                This member has not added a bio yet.
              </p>
            )}
          </div>
        </header>

        <section aria-labelledby="talent-skills-heading" className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2
              id="talent-skills-heading"
              className="text-lg font-semibold tracking-tight text-ink"
            >
              Skills & endorsements
            </h2>
            <p className="text-xs text-ink-muted">
              Endorsements are given by community members and mentors.
            </p>
          </div>

          {skills.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-hairline bg-surface-1 p-5 text-sm text-ink-muted">
              No skills listed yet.
            </p>
          ) : (
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {skills.map((skill) => {
                const endorsement = endorsementForSkill(endorsements, skill)
                const endorserNames =
                  endorsement?.endorsers.map((endorser) => endorser.name) ?? []

                return (
                  <li
                    key={skill}
                    className="rounded-xl border border-hairline bg-surface-1 p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-sm font-semibold text-ink">{skill}</span>
                      {endorsement && endorsement.count > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-accent-strong/10 px-2 py-0.5 text-xs font-semibold text-accent-strong">
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          {endorsement.count}
                        </span>
                      )}
                    </div>
                    {endorserNames.length > 0 && (
                      <p className="mt-1.5 text-xs text-ink-muted">
                        Endorsed by {endorserNames.join(', ')}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="talent-projects-heading" className="mt-10">
          <h2
            id="talent-projects-heading"
            className="text-lg font-semibold tracking-tight text-ink"
          >
            Showcase projects
          </h2>

          {orderedProjects.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-hairline bg-surface-1 p-5 text-sm text-ink-muted">
              No projects added yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {orderedProjects.map((project, index) => (
                <ProjectCard
                  key={project.id ?? `${project.title}-${index}`}
                  project={project}
                />
              ))}
            </div>
          )}
        </section>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-hairline pt-8">
          <Link href="/jobs" className={primaryCta}>
            Browse jobs
          </Link>
          <Link href="/community/members" className={secondaryCta}>
            Explore the community
          </Link>
        </div>
      </Container>
    </div>
  )
}
