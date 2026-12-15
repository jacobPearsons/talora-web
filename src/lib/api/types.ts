export type ApiRole = 'SEEKER' | 'ADMIN' | 'EDITOR' | 'VIEWER'
export type TaloraRole = 'seeker' | 'admin' | 'editor' | 'viewer'

export interface Pagination {
  total: number
  cursor: string | null
}

export interface ApiSuccess<T> {
  success: true
  data: T
  pagination?: Pagination
}

export interface ApiFailure {
  success: false
  error: string
}

export type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure

export interface UserProfile {
  id: string
  name: string
  email: string
  role: ApiRole
  username?: string | null
  permissions?: string[]
  phone?: string | null
  bio?: string | null
  avatarUrl?: string | null
  headline?: string | null
  location?: string | null
  skills?: string[]
  resumePath?: string | null
  resumeFileName?: string | null
  salaryMin?: number | null
  salaryMax?: number | null
  currency?: string | null
  remoteOnly?: boolean | null
  employmentType?: string | null
  onboardingCompleted?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface AuthResponse {
  user: UserProfile
  accessToken: string
}

export interface RefreshResponse {
  accessToken: string
}

export interface EmployerSummary {
  id: string
  name: string
  slug: string
  logoUrl: string | null
  website: string | null
  industry: string | null
  location: string | null
  size: string | null
  about: string | null
  verificationStatus: 'LEAD' | 'CONTACTED' | 'VETTING' | 'VERIFIED' | 'DECLINED'
}

export interface SkillMatch {
  score: number
  matched: string[]
  missing: string[]
}

export interface JobSummary {
  id: string
  slug: string
  title: string
  location: string
  remote: boolean
  salaryMin: number | null
  salaryMax: number | null
  currency: string
  tags: string[]
  category: string
  seniority: string
  employmentType: string
  featured: boolean
  postedAt: string | null
  expiresAt: string | null
  employer: EmployerSummary
  company: string
  companyLogo: string | null
  match?: SkillMatch
}

export interface JobDetail extends JobSummary {
  description: string
  requirements: string[]
  responsibilities: string[]
  industry: string | null
  status: 'PUBLISHED'
  createdAt: string
  updatedAt: string
}

export interface FacetGroup {
  category?: string
  seniority?: string
  employmentType?: string
  _count: { _all: number }
}

export interface JobFacets {
  categories: FacetGroup[]
  seniorities: FacetGroup[]
  employmentTypes: FacetGroup[]
}

export type ApplicationStatus =
  | 'RECEIVED'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'REVIEWING'
  | 'SHORTLISTED'
  | 'INTERVIEWING'
  | 'OFFER'
  | 'OFFERED'
  | 'REJECTED'
  | 'HIRED'
  | 'WITHDRAWN'

export interface ApplicationJob {
  id: string
  slug: string
  title: string
  location: string
  status: string
  employer: { name: string; logoUrl: string | null }
}

export interface Application {
  id: string
  jobId: string
  userId: string | null
  applicantName: string
  applicantEmail: string
  applicantPhone: string | null
  coverLetter: string
  portfolioUrl: string | null
  resumePath: string | null
  resumeFileName: string | null
  status: ApplicationStatus
  submittedAt: string
  updatedAt: string
  job: ApplicationJob
  company?: string
}

export interface SavedJob {
  id: string
  userId: string
  jobId: string
  job: JobSummary & { description?: string }
}

export type AlertFrequency = 'DAILY' | 'WEEKLY'

export interface JobAlert {
  id: string
  email: string
  frequency: AlertFrequency
  query: string | null
  category: string | null
  location: string | null
  remote: boolean | null
  employmentType: string | null
  confirmedAt: string | null
  unsubscribedAt: string | null
  lastSentAt: string | null
  createdAt: string
}

export interface BlogAuthor {
  name: string
  avatar: string | null
  role: string | null
}

export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  image: string | null
  category: string
  author: BlogAuthor
  date: string
  readTime: number
  featured: boolean
  createdAt: string
  updatedAt: string
}

export interface NotificationItem {
  id: string
  userId?: string
  type: string
  title: string
  body: string
  data: unknown
  read: boolean
  createdAt: string
}

export interface JobListQuery {
  q?: string
  category?: string
  seniority?: string
  location?: string
  remote?: 'true' | 'false'
  employmentType?: string
  cursor?: string
  limit?: number
}
