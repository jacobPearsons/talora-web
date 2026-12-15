'use client'

import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useFocusTrap } from '@/components/ui/use-focus-trap'
import { focusRing } from '@/components/ui/styles'
import type { EmployerCandidate } from '@/features/employers/api'
import {
  evaluationsQueryKey,
  fetchEvaluations,
  submitEvaluation,
  type CandidateEvaluation,
  type HireRecommendation,
} from '@/features/evaluations/api'
import { useToast } from '@/lib/toast-provider'

const MAX_NOTES = 2000

const RECOMMENDATION_OPTIONS: { value: HireRecommendation; label: string }[] = [
  { value: 'STRONG_YES', label: 'Strong yes' },
  { value: 'YES', label: 'Yes' },
  { value: 'NEUTRAL', label: 'Neutral' },
  { value: 'NO', label: 'No' },
  { value: 'STRONG_NO', label: 'Strong no' },
]

const SCORE_LABELS = ['1 — Poor', '2 — Below bar', '3 — Meets bar', '4 — Strong', '5 — Exceptional']

interface CandidateScorecardDrawerProps {
  candidate: EmployerCandidate | null
  onClose: () => void
}

export function CandidateScorecardDrawer({ candidate, onClose }: CandidateScorecardDrawerProps) {
  const panelRef = useFocusTrap(Boolean(candidate), onClose)
  const applicationId = candidate?.id ?? ''

  const { data: evaluations = [], isLoading } = useQuery({
    queryKey: evaluationsQueryKey(applicationId),
    queryFn: () => fetchEvaluations(applicationId),
    enabled: Boolean(candidate),
  })

  if (!candidate) return null

  const existing = evaluations[0]

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close candidate scorecard drawer"
        className="fixed inset-0 w-full cursor-default bg-ink/50 backdrop-blur-xs transition-opacity motion-reduce:transition-none"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="scorecard-title"
        tabIndex={-1}
        className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-hairline bg-surface-1 p-6 shadow-2xl outline-none"
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
              Candidate evaluation
            </p>
            <h2 id="scorecard-title" className="text-lg font-bold text-ink">
              Scorecard: {candidate.applicantName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scorecard"
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-ink-muted hover:bg-surface-2 hover:text-ink ${focusRing}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {isLoading ? (
          <p className="mt-6 text-sm text-ink-muted">Loading saved evaluation…</p>
        ) : null}

        <CandidateScorecardForm
          key={`${candidate.id}:${existing?.id ?? 'new'}`}
          applicationId={candidate.id}
          existing={existing}
          onClose={onClose}
        />
      </div>
    </div>
  )
}

function CandidateScorecardForm({
  applicationId,
  existing,
  onClose,
}: {
  applicationId: string
  existing?: CandidateEvaluation
  onClose: () => void
}) {
  const { showToast } = useToast()
  const queryClient = useQueryClient()

  const [technicalScore, setTechnicalScore] = useState(existing?.technicalScore ?? 3)
  const [cultureScore, setCultureScore] = useState(existing?.cultureScore ?? 3)
  const [communicationScore, setCommunicationScore] = useState(existing?.communicationScore ?? 3)
  const [recommendation, setRecommendation] = useState<HireRecommendation>(
    existing?.recommendation ?? 'NEUTRAL',
  )
  const [notes, setNotes] = useState(existing?.notes ?? '')

  const mutation = useMutation({
    mutationFn: (input: {
      technicalScore: number
      cultureScore: number
      communicationScore: number
      recommendation: HireRecommendation
      notes?: string
    }) => submitEvaluation(applicationId, input),
    onSuccess: () => {
      showToast('success', 'Evaluation saved')
      queryClient.invalidateQueries({ queryKey: evaluationsQueryKey(applicationId) })
      onClose()
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error && error.message ? error.message : 'Could not submit scorecard'
      showToast('error', message)
    },
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedNotes = notes.trim()
    if (trimmedNotes.length > MAX_NOTES) {
      showToast('error', `Notes must be ${MAX_NOTES} characters or fewer`)
      return
    }
    mutation.mutate({
      technicalScore,
      cultureScore,
      communicationScore,
      recommendation,
      notes: trimmedNotes || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-1 flex-col gap-5">
      <ScoreField
        id="score-technical"
        label="Technical proficiency"
        value={technicalScore}
        onChange={setTechnicalScore}
      />
      <ScoreField
        id="score-culture"
        label="Culture fit"
        value={cultureScore}
        onChange={setCultureScore}
      />
      <ScoreField
        id="score-communication"
        label="Communication"
        value={communicationScore}
        onChange={setCommunicationScore}
      />

      <div>
        <label htmlFor="scorecard-recommendation" className="block text-xs font-semibold text-ink">
          Recommendation
        </label>
        <select
          id="scorecard-recommendation"
          value={recommendation}
          onChange={(event) => setRecommendation(event.target.value as HireRecommendation)}
          className={`mt-1 min-h-11 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink ${focusRing}`}
        >
          {RECOMMENDATION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="scorecard-notes" className="block text-xs font-semibold text-ink">
            Evaluation notes
          </label>
          <span className="text-xs text-ink-muted">
            {notes.length}/{MAX_NOTES}
          </span>
        </div>
        <textarea
          id="scorecard-notes"
          rows={5}
          maxLength={MAX_NOTES}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Key strengths, concerns, and interview takeaways…"
          className={`mt-1 block w-full rounded-md border border-hairline bg-canvas p-3 text-sm text-ink placeholder:text-ink-muted ${focusRing}`}
        />
      </div>

      <div className="mt-auto border-t border-hairline pt-4">
        <button
          type="submit"
          disabled={mutation.isPending}
          className={`min-h-11 w-full rounded-md bg-accent-strong px-4 text-sm font-semibold text-canvas transition-colors hover:bg-accent-strong-hover disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
        >
          {mutation.isPending ? 'Saving…' : 'Save evaluation'}
        </button>
      </div>
    </form>
  )
}

function ScoreField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-ink">
        {label} (1–5)
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className={`mt-1 min-h-11 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink ${focusRing}`}
      >
        {[1, 2, 3, 4, 5].map((score) => (
          <option key={score} value={score}>
            {SCORE_LABELS[score - 1]}
          </option>
        ))}
      </select>
    </div>
  )
}
