'use client'

import { useMemo } from 'react'
import { CheckCircle2, ChevronRight, Sparkles } from 'lucide-react'
import type { AuthUser } from '@/lib/auth-provider'

export interface MissingStep {
  id: string
  label: string
  targetSection: string
  weight: number
}

export function calculateCompleteness(user: AuthUser | null): {
  score: number
  missingSteps: MissingStep[]
} {
  if (!user) return { score: 0, missingSteps: [] }

  const steps: { check: boolean; missing: MissingStep }[] = [
    {
      check: Boolean(user.headline && user.headline.trim().length > 0),
      missing: {
        id: 'headline',
        label: 'Add a professional headline',
        targetSection: 'headline-section',
        weight: 15,
      },
    },
    {
      check: Boolean(user.bio && user.bio.trim().length > 0),
      missing: {
        id: 'bio',
        label: 'Write a brief professional summary',
        targetSection: 'bio-section',
        weight: 15,
      },
    },
    {
      check: Boolean(user.location && user.location.trim().length > 0),
      missing: {
        id: 'location',
        label: 'Specify your location or remote preference',
        targetSection: 'location-section',
        weight: 10,
      },
    },
    {
      check: Boolean(user.skills && user.skills.length >= 3),
      missing: {
        id: 'skills',
        label: 'List at least 3 core skills',
        targetSection: 'skills-section',
        weight: 20,
      },
    },
    {
      check: Boolean(user.salaryMin || user.salaryMax),
      missing: {
        id: 'compensation',
        label: 'State your target compensation',
        targetSection: 'compensation-section',
        weight: 10,
      },
    },
    {
      check: Boolean(user.resumeFileName && user.resumeFileName.length > 0),
      missing: {
        id: 'resume',
        label: 'Upload your resume (PDF or DOCX)',
        targetSection: 'resume-section',
        weight: 20,
      },
    },
    {
      check: Boolean(user.avatarUrl && user.avatarUrl.length > 0),
      missing: {
        id: 'avatar',
        label: 'Upload a profile photo',
        targetSection: 'avatar-section',
        weight: 10,
      },
    },
  ]

  let score = 0
  const missingSteps: MissingStep[] = []

  for (const step of steps) {
    if (step.check) {
      score += step.missing.weight
    } else {
      missingSteps.push(step.missing)
    }
  }

  return { score, missingSteps }
}

interface ProfileCompletenessCardProps {
  user: AuthUser | null
  onSectionClick?: (targetSection: string) => void
  className?: string
}

export function ProfileCompletenessCard({
  user,
  onSectionClick,
  className = '',
}: ProfileCompletenessCardProps) {
  const { score, missingSteps } = useMemo(() => calculateCompleteness(user), [user])

  return (
    <div
      className={`rounded-xl border border-hairline bg-surface-1 p-6 shadow-xs ${className}`.trim()}
      role="region"
      aria-label="Profile strength"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent-strong" aria-hidden="true" />
          <h3 className="text-base font-semibold text-ink">
            Profile strength: {score}%
          </h3>
        </div>
        <span className="text-xs text-ink-muted">
          {score === 100
            ? 'Your profile is fully verified for priority employer discovery.'
            : `${missingSteps.length} recommendation${missingSteps.length === 1 ? '' : 's'} to unlock maximum visibility`}
        </span>
      </div>

      {/* Progress Bar */}
      <div
        className="mt-4 h-2 w-full overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Profile completeness percentage"
      >
        <div
          className={`h-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${
            score >= 80 ? 'bg-trust' : score >= 50 ? 'bg-accent-strong' : 'bg-warning'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>

      {/* Missing Items Action Checklist */}
      {missingSteps.length > 0 && (
        <div className="mt-5 space-y-2 border-t border-hairline pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Next steps to complete
          </p>
          <ul className="space-y-1.5" role="list">
            {missingSteps.map((step) => (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => onSectionClick?.(step.targetSection)}
                  className="group flex w-full items-center justify-between rounded-lg p-2 text-left text-sm text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-strong" aria-hidden="true" />
                    <span>{step.label}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs font-medium text-accent-strong group-hover:underline">
                    <span>+{step.weight}%</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {score === 100 && (
        <div className="mt-4 flex items-center gap-2 text-sm text-trust">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>All profile criteria completed. Employers see your verified status.</span>
        </div>
      )}
    </div>
  )
}
