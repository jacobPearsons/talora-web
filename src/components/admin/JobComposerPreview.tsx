'use client'

import { useMemo, useState } from 'react'
import {
  Briefcase,
  Building,
  CheckCircle2,
  DollarSign,
  Globe,
  MapPin,
  Sparkles,
} from 'lucide-react'
import { Badge, Card } from '@/components/ui'

export interface JobComposerFormPreviewState {
  title: string
  category?: string
  seniority?: string
  employmentType?: string
  location?: string
  remote?: boolean
  salaryMin?: string | number
  salaryMax?: string | number
  currency?: string
  description?: string
  requirements?: string | string[]
  responsibilities?: string | string[]
  tags?: string | string[]
  featured?: boolean
  curationNotes?: string
}

export interface JobComposerPreviewProps {
  formState: JobComposerFormPreviewState
  employerName?: string
}

function formatSalary(
  min?: string | number,
  max?: string | number,
  currency = 'USD',
): string {
  const minNum = min ? Number(min) : null
  const maxNum = max ? Number(max) : null
  const symbol =
    currency === 'USD'
      ? '$'
      : currency === 'EUR'
        ? '€'
        : currency === 'GBP'
          ? '£'
          : `${currency} `

  if (minNum && maxNum) {
    return `${symbol}${minNum.toLocaleString()}–${symbol}${maxNum.toLocaleString()}`
  }
  if (minNum) {
    return `From ${symbol}${minNum.toLocaleString()}`
  }
  if (maxNum) {
    return `Up to ${symbol}${maxNum.toLocaleString()}`
  }
  return 'Competitive compensation'
}

export function JobComposerPreview({
  formState,
  employerName = 'Talora Partner Employer',
}: JobComposerPreviewProps) {
  const [previewMode, setPreviewMode] = useState<'card' | 'detail'>('card')

  const parsedRequirements = useMemo(() => {
    if (!formState.requirements) return []
    if (Array.isArray(formState.requirements)) return formState.requirements
    return formState.requirements
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  }, [formState.requirements])

  const parsedResponsibilities = useMemo(() => {
    if (!formState.responsibilities) return []
    if (Array.isArray(formState.responsibilities)) return formState.responsibilities
    return formState.responsibilities
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  }, [formState.responsibilities])

  const parsedTags = useMemo(() => {
    if (!formState.tags) return []
    if (Array.isArray(formState.tags)) return formState.tags
    return formState.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
  }, [formState.tags])

  const salaryDisplay = formatSalary(
    formState.salaryMin,
    formState.salaryMax,
    formState.currency,
  )

  return (
    <div className="space-y-4">
      {/* View Switcher Bar */}
      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Seeker Perspective
          </span>
          <Badge variant="trust" className="text-xs">
            Live Preview
          </Badge>
        </div>
        <div
          role="tablist"
          aria-label="Preview display mode"
          className="flex items-center rounded-lg border border-hairline bg-surface-2/60 p-0.5"
        >
          <button
            role="tab"
            type="button"
            aria-selected={previewMode === 'card'}
            onClick={() => setPreviewMode('card')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              previewMode === 'card'
                ? 'bg-surface-1 font-semibold text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Catalog Card
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={previewMode === 'detail'}
            onClick={() => setPreviewMode('detail')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              previewMode === 'detail'
                ? 'bg-surface-1 font-semibold text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Full Detail Page
          </button>
        </div>
      </div>

      {previewMode === 'card' ? (
        /* Catalog Card View */
        <Card className="relative overflow-hidden p-6 transition-shadow hover:shadow-md">
          {formState.featured && (
            <div className="absolute right-0 top-0 rounded-bl-lg bg-accent-strong/10 px-3 py-1 text-xs font-semibold text-accent-strong flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Featured
            </div>
          )}

          <div className="flex flex-col gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                <span className="flex items-center gap-1">
                  <Building className="h-3.5 w-3.5" aria-hidden="true" />
                  {employerName}
                </span>
                <span>•</span>
                <span>{formState.category || 'Engineering'}</span>
              </div>
              <h3 className="mt-1 font-display text-lg font-bold text-ink">
                {formState.title || 'Untitled Role'}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              {formState.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {formState.location}
                </span>
              )}
              {formState.remote && (
                <span className="flex items-center gap-1">
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  Remote Friendly
                </span>
              )}
              <span className="flex items-center gap-1 font-medium text-ink">
                <DollarSign className="h-3.5 w-3.5 text-trust" aria-hidden="true" />
                {salaryDisplay}
              </span>
              {formState.seniority && (
                <span className="flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  {formState.seniority}
                </span>
              )}
            </div>

            {formState.description && (
              <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
                {formState.description}
              </p>
            )}

            {parsedTags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 pt-2 border-t border-hairline/60">
                {parsedTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-ink-muted font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </Card>
      ) : (
        /* Full Job Detail Page View */
        <Card className="p-6 md:p-8 space-y-6">
          <div className="border-b border-hairline pb-4">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <span>{employerName}</span>
              <span>•</span>
              <span>{formState.category}</span>
              {formState.seniority && <span>• {formState.seniority}</span>}
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink">
              {formState.title || 'Untitled Role'}
            </h2>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-muted">
              {formState.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {formState.location}
                </span>
              )}
              <span className="flex items-center gap-1 font-semibold text-ink">
                {salaryDisplay}
              </span>
              <span>{formState.employmentType || 'Full-time'}</span>
            </div>
          </div>

          {formState.description && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-ink-muted">
                About the Role
              </h4>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                {formState.description}
              </p>
            </div>
          )}

          {parsedRequirements.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-ink-muted">
                Key Requirements
              </h4>
              <ul className="space-y-1.5 text-sm text-ink">
                {parsedRequirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2
                      className="h-4 w-4 text-trust shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {parsedResponsibilities.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-ink-muted">
                Responsibilities
              </h4>
              <ul className="space-y-1.5 text-sm text-ink">
                {parsedResponsibilities.map((resp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-accent-strong">•</span>
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {parsedTags.length > 0 && (
            <div className="border-t border-hairline pt-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                Core Competencies & Stack
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {parsedTags.map((tag) => (
                  <Badge key={tag} variant="neutral">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
