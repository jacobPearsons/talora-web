import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api/client'
import type {
  AdminApplication,
  AdminBlogPost,
  AdminEmployer,
  AdminJob,
  AdminMetrics,
  AdminRole,
  AdminUser,
  ApplicationNote,
  ApplicationStatus,
  AuditEvent,
  CreateEmployerInput,
  EmployerInquiry,
  EmployerVerificationStatus,
  InquiryStatus,
  JobStatus,
  VerificationChecklist,
} from './types'

// Inquiries
export async function fetchAdminInquiries(params?: {
  status?: InquiryStatus
  cursor?: string
  limit?: number
}): Promise<EmployerInquiry[]> {
  const query = new URLSearchParams()
  if (params?.status) query.set('status', params.status)
  if (params?.cursor) query.set('cursor', params.cursor)
  if (params?.limit) query.set('limit', String(params.limit))
  const qs = query.toString()
  return apiGet<EmployerInquiry[]>(`/admin/employer-inquiries${qs ? `?${qs}` : ''}`)
}

export async function updateInquiry(
  id: string,
  input: {
    status?: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'DECLINED'
    notes?: string
  },
): Promise<EmployerInquiry> {
  return apiPatch<EmployerInquiry>(`/admin/employer-inquiries/${id}`, input)
}

export async function convertInquiryToEmployer(id: string): Promise<AdminEmployer> {
  const result = await apiPost<{ inquiry: EmployerInquiry; employer: AdminEmployer } | AdminEmployer>(
    `/admin/employer-inquiries/${id}/convert`,
    {},
  )
  return 'employer' in result ? result.employer : result
}

// Employers
export async function fetchAdminEmployers(params?: {
  q?: string
  status?: EmployerVerificationStatus
  cursor?: string
  limit?: number
}): Promise<AdminEmployer[]> {
  const query = new URLSearchParams()
  if (params?.q) query.set('q', params.q)
  if (params?.status) query.set('status', params.status)
  if (params?.cursor) query.set('cursor', params.cursor)
  if (params?.limit) query.set('limit', String(params.limit))
  const qs = query.toString()
  return apiGet<AdminEmployer[]>(`/admin/employers${qs ? `?${qs}` : ''}`)
}

export async function fetchAdminEmployerById(id: string): Promise<AdminEmployer> {
  return apiGet<AdminEmployer>(`/admin/employers/${id}`)
}

export async function createAdminEmployer(input: CreateEmployerInput): Promise<AdminEmployer> {
  return apiPost<AdminEmployer>('/admin/employers', input)
}

export async function updateAdminEmployer(
  id: string,
  input: Partial<CreateEmployerInput>,
): Promise<AdminEmployer> {
  return apiPatch<AdminEmployer>(`/admin/employers/${id}`, input)
}

export async function verifyAdminEmployer(
  id: string,
  checklist?: VerificationChecklist,
): Promise<AdminEmployer> {
  const payload = checklist
    ? {
        identity: Boolean(checklist.domainVerified),
        businessRegistration: Boolean(checklist.registrationChecked),
        references: Boolean(checklist.referencesChecked),
        call: Boolean(checklist.interviewCompleted),
      }
    : {
        identity: true,
        businessRegistration: true,
        references: true,
        call: true,
      }
  return apiPost<AdminEmployer>(`/admin/employers/${id}/verify`, {
    checklist: payload,
    notes: checklist?.notes,
  })
}

export async function declineAdminEmployer(
  id: string,
  reason: string,
): Promise<AdminEmployer> {
  return apiPost<AdminEmployer>(`/admin/employers/${id}/decline`, { reason, notes: reason })
}

// Jobs
export async function fetchAdminJobs(params?: {
  q?: string
  status?: JobStatus
  cursor?: string
  limit?: number
}): Promise<AdminJob[]> {
  const query = new URLSearchParams()
  if (params?.q) query.set('q', params.q)
  if (params?.status) query.set('status', params.status)
  if (params?.cursor) query.set('cursor', params.cursor)
  if (params?.limit) query.set('limit', String(params.limit))
  const qs = query.toString()
  return apiGet<AdminJob[]>(`/admin/jobs${qs ? `?${qs}` : ''}`)
}

export async function fetchAdminJobById(id: string): Promise<AdminJob> {
  return apiGet<AdminJob>(`/admin/jobs/${id}`)
}

export interface CreateJobInput {
  title: string
  employerId: string
  location: string
  remote: boolean
  category: string
  seniority: string
  employmentType: string
  industry?: string
  salaryMin?: number
  salaryMax?: number
  currency?: string
  description: string
  requirements: string[]
  responsibilities?: string[]
  tags?: string[]
  featured?: boolean
  curationNotes?: string
}

export async function createAdminJob(input: CreateJobInput): Promise<AdminJob> {
  return apiPost<AdminJob>('/admin/jobs', input)
}

export async function updateAdminJob(
  id: string,
  input: Partial<CreateJobInput>,
): Promise<AdminJob> {
  return apiPatch<AdminJob>(`/admin/jobs/${id}`, input)
}

export async function publishAdminJob(id: string): Promise<AdminJob> {
  return apiPost<AdminJob>(`/admin/jobs/${id}/publish`, {})
}

export async function unpublishAdminJob(id: string): Promise<AdminJob> {
  return apiPost<AdminJob>(`/admin/jobs/${id}/unpublish`, {})
}

export async function closeAdminJob(id: string): Promise<AdminJob> {
  return apiPost<AdminJob>(`/admin/jobs/${id}/close`, {})
}

export async function deleteAdminJob(id: string): Promise<void> {
  return apiDelete(`/admin/jobs/${id}`)
}

// Applications
export async function fetchAdminApplications(params?: {
  jobId?: string
  status?: ApplicationStatus
  cursor?: string
  limit?: number
}): Promise<AdminApplication[]> {
  const query = new URLSearchParams()
  if (params?.jobId) query.set('jobId', params.jobId)
  if (params?.status) query.set('status', params.status)
  if (params?.cursor) query.set('cursor', params.cursor)
  if (params?.limit) query.set('limit', String(params.limit))
  const qs = query.toString()
  return apiGet<AdminApplication[]>(`/admin/applications${qs ? `?${qs}` : ''}`)
}

export async function fetchAdminApplicationById(id: string): Promise<AdminApplication> {
  return apiGet<AdminApplication>(`/admin/applications/${id}`)
}

export async function updateAdminApplicationStatus(
  id: string,
  status: ApplicationStatus,
): Promise<AdminApplication> {
  return apiPatch<AdminApplication>(`/admin/applications/${id}/status`, { status })
}

export async function addApplicationNote(
  id: string,
  note: string,
): Promise<ApplicationNote> {
  return apiPost<ApplicationNote>(`/admin/applications/${id}/notes`, { body: note })
}

// Users & Blog & Audit
export async function fetchAdminUsers(): Promise<AdminUser[]> {
  return apiGet<AdminUser[]>('/admin/users')
}

export async function updateAdminUserRole(
  id: string,
  role: AdminRole,
): Promise<AdminUser> {
  return apiPatch<AdminUser>(`/admin/users/${id}/role`, { role })
}

export async function fetchAdminBlogPosts(): Promise<AdminBlogPost[]> {
  return apiGet<AdminBlogPost[]>('/admin/blog-posts')
}

export async function deleteAdminBlogPost(id: string): Promise<void> {
  return apiDelete(`/admin/blog-posts/${id}`)
}

export async function fetchAuditEvents(params?: {
  actorId?: string
  action?: string
  resource?: string
  from?: string
  to?: string
  cursor?: string
  take?: number
}): Promise<AuditEvent[]> {
  const query = new URLSearchParams()
  if (params?.actorId) query.set('actorId', params.actorId)
  if (params?.action) query.set('action', params.action)
  if (params?.resource) query.set('resource', params.resource)
  if (params?.from) query.set('from', params.from)
  if (params?.to) query.set('to', params.to)
  if (params?.cursor) query.set('cursor', params.cursor)
  if (params?.take) query.set('take', String(params.take))
  const qs = query.toString()
  return apiGet<AuditEvent[]>(`/audit/events${qs ? `?${qs}` : ''}`)
}

export async function fetchAdminMetrics(): Promise<AdminMetrics> {
  const [inquiries, employers, jobs, applications] = await Promise.all([
    fetchAdminInquiries({ status: 'NEW', limit: 50 }).catch(() => []),
    fetchAdminEmployers({ status: 'VERIFIED', limit: 50 }).catch(() => []),
    fetchAdminJobs({ status: 'PUBLISHED', limit: 50 }).catch(() => []),
    fetchAdminApplications({ status: 'RECEIVED', limit: 50 }).catch(() => []),
  ])

  return {
    newInquiriesCount: inquiries.length,
    verifiedEmployersCount: employers.length,
    publishedJobsCount: jobs.length,
    receivedApplicationsCount: applications.length,
  }
}
