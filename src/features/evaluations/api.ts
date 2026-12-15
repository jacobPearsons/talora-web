import { apiDelete, apiGet, apiPost } from '@/lib/api/client'

export type HireRecommendation = 'STRONG_YES' | 'YES' | 'NEUTRAL' | 'NO' | 'STRONG_NO'

export interface CandidateEvaluation {
  id: string
  applicationId: string
  evaluatorId: string
  technicalScore: number
  cultureScore: number
  communicationScore: number
  recommendation: HireRecommendation
  notes: string | null
  createdAt: string
  updatedAt: string
  evaluator: {
    id: string
    name: string
    avatarUrl: string | null
  }
}

export interface EvaluationInput {
  technicalScore: number
  cultureScore: number
  communicationScore: number
  recommendation: HireRecommendation
  notes?: string
}

export const evaluationsQueryKey = (applicationId: string) =>
  ['applications', applicationId, 'evaluations'] as const

export async function fetchEvaluations(applicationId: string): Promise<CandidateEvaluation[]> {
  return apiGet<CandidateEvaluation[]>(`/applications/${applicationId}/evaluations`)
}

export async function submitEvaluation(
  applicationId: string,
  input: EvaluationInput,
): Promise<CandidateEvaluation> {
  return apiPost<CandidateEvaluation>(`/applications/${applicationId}/evaluations`, input)
}

export async function updateEvaluation(
  applicationId: string,
  input: EvaluationInput,
): Promise<CandidateEvaluation> {
  return submitEvaluation(applicationId, input)
}

export async function deleteEvaluation(evaluationId: string): Promise<void> {
  await apiDelete(`/evaluations/${evaluationId}`)
}
