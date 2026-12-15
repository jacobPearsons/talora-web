import { z } from 'zod'
import { apiDelete, apiGet, apiPost, apiUpload } from '@/lib/api/client'
import type { Application } from '@/lib/api/types'

export const applicationsQueryKey = ['applications', 'me'] as const

export const MAX_RESUME_BYTES = 10 * 1024 * 1024
export const RESUME_ACCEPT = 'application/pdf,.pdf'

const optionalText = (max: number, message: string) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z.string().trim().max(max, message).optional(),
  )

export const applicationFormSchema = z.object({
  applicantName: z
    .string()
    .trim()
    .min(1, 'Enter your name')
    .max(120, 'Name must be 120 characters or fewer'),
  applicantEmail: z
    .string()
    .trim()
    .min(1, 'Enter your email address')
    .email('Enter a valid email address')
    .max(254, 'Email must be 254 characters or fewer'),
  applicantPhone: optionalText(30, 'Phone number must be 30 characters or fewer'),
  coverLetter: z
    .string()
    .trim()
    .min(20, 'Tell us a little more — at least 20 characters')
    .max(20000, 'Cover letter must be 20,000 characters or fewer'),
  portfolioUrl: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z
      .string()
      .trim()
      .max(500, 'Portfolio URL must be 500 characters or fewer')
      .url('Enter a full URL, including https://')
      .optional(),
  ),
})

export type ApplicationFormValues = z.infer<typeof applicationFormSchema>

export interface ApplicationSubmission extends ApplicationFormValues {
  resumePath?: string
  resumeFileName?: string
}

export interface ResumeUpload {
  resumePath: string
  resumeFileName: string
}

export function resumeFileError(file: File): string | null {
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')

  if (!isPdf) return 'Please upload a PDF file.'
  if (file.size > MAX_RESUME_BYTES) return 'Resume must be 10 MB or smaller.'

  return null
}

export async function uploadResume(file: File): Promise<ResumeUpload> {
  const formData = new FormData()
  formData.set('resume', file)
  return apiUpload<ResumeUpload>('/upload/resume', formData)
}

export async function submitApplication(
  slug: string,
  input: ApplicationSubmission,
): Promise<Application> {
  return apiPost<Application>(`/jobs/${encodeURIComponent(slug)}/apply`, input)
}

export async function fetchMyApplications(): Promise<Application[]> {
  return apiGet<Application[]>('/applications/me')
}

export async function withdrawApplication(id: string): Promise<void> {
  await apiDelete(`/applications/${encodeURIComponent(id)}`)
}
