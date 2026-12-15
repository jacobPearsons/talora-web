import { focusRing } from '@/components/ui/styles'

interface SkillMatchBadgeProps {
  score: number
  matched: string[]
  missing: string[]
}

type MatchLevel = 'high' | 'moderate' | 'low'

const levelStyles: Record<MatchLevel, string> = {
  high: 'bg-trust text-canvas',
  moderate: 'bg-accent-strong text-canvas',
  low: 'bg-surface-2 text-ink-muted',
}

function clampScore(score: number): number {
  if (!Number.isFinite(score)) return 0
  return Math.max(0, Math.min(100, Math.round(score)))
}

function levelFor(score: number): MatchLevel {
  if (score >= 80) return 'high'
  if (score >= 50) return 'moderate'
  return 'low'
}

export function SkillMatchBadge({ score, matched, missing }: SkillMatchBadgeProps) {
  const value = clampScore(score)
  const level = levelFor(value)
  const hasDetails = matched.length > 0 || missing.length > 0

  return (
    <span className="group/skill relative inline-flex">
      <span
        tabIndex={0}
        aria-label={`Skill match: ${value} percent. ${matched.length} matched, ${missing.length} missing.`}
        className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-medium ${levelStyles[level]} ${focusRing}`}
      >
        {value}% match
      </span>

      {hasDetails && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-0 top-full z-20 mt-2 w-[min(16rem,calc(100vw-3rem))] rounded-md border border-hairline bg-surface-1 p-3 text-left text-xs text-ink shadow-xs invisible opacity-0 transition-[opacity,visibility] duration-150 ease-standard group-hover/skill:visible group-hover/skill:opacity-100 group-focus-within/skill:visible group-focus-within/skill:opacity-100 motion-reduce:transition-none"
        >
          <span className="block font-medium text-ink">Skill match</span>

          {matched.length > 0 && (
            <span className="mt-2 block">
              <span className="block text-ink-muted">Matched</span>
              <span className="mt-1 block">
                {matched.map((skill, index) => (
                  <span
                    key={`matched-${skill}-${index}`}
                    className="flex items-center gap-1.5 text-ink"
                  >
                    <span aria-hidden="true" className="text-trust">
                      ✓
                    </span>
                    {skill}
                  </span>
                ))}
              </span>
            </span>
          )}

          {missing.length > 0 && (
            <span className="mt-2 block">
              <span className="block text-ink-muted">Missing</span>
              <span className="mt-1 block">
                {missing.map((skill, index) => (
                  <span
                    key={`missing-${skill}-${index}`}
                    className="flex items-center gap-1.5 text-ink-muted"
                  >
                    <span aria-hidden="true" className="text-ink-muted">
                      ✗
                    </span>
                    {skill}
                  </span>
                ))}
              </span>
            </span>
          )}
        </span>
      )}
    </span>
  )
}
