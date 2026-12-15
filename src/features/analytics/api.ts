import { apiGet } from '@/lib/api/client'

export interface OperationsOverview {
  totalJobs: number
  publishedJobs: number
  totalEmployers: number
  verifiedEmployers: number
  totalApplications: number
  totalUsers: number
}

export interface VerificationVelocity {
  verifiedInPeriod: number
  averageVerificationHours: number
}

export interface FunnelData {
  received: number
  underReview: number
  shortlisted: number
  interviewing: number
  offered: number
  hired: number
  rejected: number
}

export interface EmployerFunnelResponse {
  employerId: string
  companyName: string
  funnel: FunnelData
}

export async function fetchAdminOverview(): Promise<OperationsOverview> {
  return apiGet<OperationsOverview>('/admin/analytics/overview')
}

export async function fetchVerificationVelocity(): Promise<VerificationVelocity> {
  return apiGet<VerificationVelocity>('/admin/analytics/velocity')
}

export async function fetchEmployerFunnel(): Promise<EmployerFunnelResponse> {
  return apiGet<EmployerFunnelResponse>('/employers/analytics/funnel')
}
