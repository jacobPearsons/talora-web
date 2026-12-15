import { z } from 'zod'
import { apiGet, apiPatch, apiPost } from '@/lib/api/client'

const optionalText = (max: number, message: string) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z.string().trim().max(max, message).optional(),
  )

export const employerInquirySchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(1, 'Enter your company name')
    .max(120, 'Company name must be 120 characters or fewer'),
  contactName: z
    .string()
    .trim()
    .min(1, 'Enter your name')
    .max(120, 'Name must be 120 characters or fewer'),
  contactEmail: z
    .string()
    .trim()
    .min(1, 'Enter your work email')
    .email('Enter a valid work email')
    .max(254, 'Email must be 254 characters or fewer'),
  contactPhone: optionalText(30, 'Phone must be 30 characters or fewer'),
  website: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z
      .string()
      .trim()
      .max(300, 'Website URL must be 300 characters or fewer')
      .url('Enter a valid URL including https://')
      .optional(),
  ),
  roleTitle: optionalText(160, 'Role title must be 160 characters or fewer'),
  hiringNeed: z
    .string()
    .trim()
    .min(20, 'Please describe your hiring need in at least 20 characters')
    .max(2000, 'Description must be 2,000 characters or fewer'),
  headcount: z.preprocess(
    (value) => {
      if (value === '' || value === undefined || value === null) return undefined
      const num = Number(value)
      return Number.isNaN(num) ? undefined : num
    },
    z
      .number()
      .int('Must be a whole number')
      .min(1, 'Headcount must be at least 1')
      .max(500, 'Headcount must be 500 or fewer')
      .optional(),
  ),
  location: optionalText(120, 'Location must be 120 characters or fewer'),
})

export type EmployerInquiryValues = z.infer<typeof employerInquirySchema>

export async function submitEmployerInquiry(
  input: EmployerInquiryValues,
): Promise<{ id: string }> {
  return apiPost<{ id: string }>('/employer-inquiries', input)
}

// --- Verified Employer Candidate Portal Types & API ---
export interface EmployerPortalData {
  employer: {
    id: string
    name: string
    slug: string
    logoUrl?: string | null
    contactName: string
    contactEmail: string
    verificationStatus: string
  }
  candidates: EmployerCandidate[]
}

export type EmployerCandidateStatus =
  | 'RECEIVED'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEWING'
  | 'OFFERED'
  | 'HIRED'
  | 'REJECTED'
  | 'WITHDRAWN'

export interface EmployerCandidate {
  id: string
  applicantName: string
  applicantEmail: string
  applicantPhone?: string | null
  coverLetter: string
  portfolioUrl?: string | null
  resumePath?: string | null
  resumeFileName?: string | null
  status: EmployerCandidateStatus
  submittedAt: string
  seeker?: {
    id?: string
    name?: string
    email?: string
    headline?: string | null
    location?: string | null
  }
  job: {
    id: string
    title: string
    slug: string
  }
}

export interface ScheduleInterviewInput {
  startTime: string
  durationMinutes?: number
  location?: string
  notes?: string
}

export interface ScheduleInterviewResponse {
  filename: string
  content: string
}

export const employerCandidatesQueryKey = ['employer-portal', 'candidates'] as const

export async function fetchEmployerCandidates(): Promise<EmployerPortalData> {
  return apiGet<EmployerPortalData>('/employer-portal/candidates')
}

export async function updateCandidateStatus(
  applicationId: string,
  status: EmployerCandidateStatus,
): Promise<EmployerCandidate> {
  return apiPatch<EmployerCandidate>(`/applications/${applicationId}/status`, { status })
}

export async function scheduleCandidateInterview(
  applicationId: string,
  input: ScheduleInterviewInput,
): Promise<ScheduleInterviewResponse> {
  return apiPost<ScheduleInterviewResponse>(
    `/employer-portal/candidates/${applicationId}/interview`,
    input,
  )
}

