export type InquiryStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'DECLINED'

export type EmployerVerificationStatus =
  | 'LEAD'
  | 'PENDING'
  | 'CONTACTED'
  | 'VETTING'
  | 'VERIFIED'
  | 'DECLINED'

export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED' | 'CLOSED'

export type ApplicationStatus =
  | 'RECEIVED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'REJECTED'
  | 'HIRED'
  | 'WITHDRAWN'

export type AdminRole = 'ADMIN' | 'EDITOR' | 'VIEWER' | 'SEEKER'

export interface VerificationChecklist {
  registrationChecked?: boolean
  domainVerified?: boolean
  referencesChecked?: boolean
  interviewCompleted?: boolean
  verifiedBy?: string
  verifiedAt?: string
  notes?: string
}

export interface EmployerInquiry {
  id: string
  companyName: string
  contactName: string
  contactEmail: string
  contactPhone?: string | null
  website?: string | null
  roleTitle?: string | null
  hiringNeed: string
  headcount?: number | null
  location?: string | null
  status: InquiryStatus
  notes?: string | null
  employerId?: string | null
  employer?: {
    id: string
    name: string
    slug: string
    verificationStatus: EmployerVerificationStatus
  } | null
  createdAt: string
  updatedAt: string
}

export interface CreateEmployerInput {
  name: string
  website?: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  industry?: string
  size?: string
  location?: string
  about?: string
  notes?: string
}

export interface AdminEmployer {
  id: string
  name: string
  slug: string
  website?: string | null
  logoUrl?: string | null
  industry?: string | null
  location?: string | null
  size?: string | null
  about?: string | null
  contactName: string
  contactEmail: string
  contactPhone?: string | null
  verificationStatus: EmployerVerificationStatus
  verificationChecklist: VerificationChecklist
  verificationNotes?: string | null
  verifiedAt?: string | null
  verifiedById?: string | null
  verifiedBy?: {
    id: string
    name: string
    email: string
  } | null
  createdAt: string
  updatedAt: string
  _count?: {
    jobs: number
    inquiries: number
  }
  jobs?: AdminJob[]
  inquiries?: EmployerInquiry[]
}

export interface AdminJob {
  id: string
  slug: string
  title: string
  employerId: string
  employer: {
    id: string
    name: string
    slug: string
    website?: string | null
    logoUrl?: string | null
    verificationStatus?: EmployerVerificationStatus
  }
  location: string
  remote: boolean
  salaryMin?: number | null
  salaryMax?: number | null
  currency: string
  tags: string[]
  category: string
  seniority: string
  employmentType: string
  industry?: string | null
  description: string
  requirements: string[]
  responsibilities: string[]
  status: JobStatus
  featured: boolean
  postedAt?: string | null
  expiresAt?: string | null
  curationNotes?: string | null
  createdById?: string | null
  publishedById?: string | null
  createdAt: string
  updatedAt: string
  _count?: {
    applications: number
  }
  applications?: AdminApplication[]
}

export interface ApplicationNote {
  id: string
  applicationId: string
  authorId?: string | null
  author?: {
    id: string
    name: string
  } | null
  body: string
  createdAt: string
}

export interface AdminApplication {
  id: string
  jobId: string
  job: {
    id: string
    slug: string
    title: string
    employer: {
      id: string
      name: string
    }
  }
  userId?: string | null
  user?: {
    id: string
    name: string
    email: string
    avatarUrl?: string | null
  } | null
  applicantName: string
  applicantEmail: string
  applicantPhone?: string | null
  coverLetter: string
  portfolioUrl?: string | null
  resumePath?: string | null
  resumeFileName?: string | null
  status: ApplicationStatus
  submittedAt: string
  updatedAt: string
  notes?: ApplicationNote[]
  _count?: {
    notes: number
  }
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: AdminRole
  createdAt: string
}

export interface AuditEvent {
  id: string
  actorId?: string | null
  action: string
  resource: string
  resourceId?: string | null
  metadata: Record<string, unknown>
  ipAddress?: string | null
  createdAt: string
  userId?: string | null
  User?: {
    id: string
    name: string
    email: string
  } | null
}

export interface AdminBlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  image?: string | null
  category: string
  authorName: string
  authorAvatar?: string | null
  authorRole?: string | null
  date: string
  readTime: number
  featured: boolean
  createdAt: string
  updatedAt: string
}

export interface AdminMetrics {
  newInquiriesCount: number
  verifiedEmployersCount: number
  publishedJobsCount: number
  receivedApplicationsCount: number
}
