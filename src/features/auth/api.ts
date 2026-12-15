import { apiGet, apiPatch, apiPost, apiUpload, refreshAccessToken } from '@/lib/api/client'
import type { AuthResponse, RefreshResponse, UserProfile } from '@/lib/api/types'

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface ProfileInput {
  name?: string
  username?: string
  email?: string
  phone?: string | null
  bio?: string | null
  headline?: string
  location?: string
  skills?: string[]
  salaryMin?: number
  salaryMax?: number
  currency?: string
  remoteOnly?: boolean
  employmentType?: string
  resumePath?: string
  resumeFileName?: string
  onboardingCompleted?: boolean
}

export async function login(input: LoginInput) {
  return apiPost<AuthResponse>('/auth/login', input)
}

export async function register(input: RegisterInput) {
  return apiPost<AuthResponse>('/auth/register', input)
}

export async function logout() {
  await apiPost<{ message: string }>('/auth/logout')
}

export async function getMe() {
  return apiGet<UserProfile>('/auth/me')
}

export async function refreshSession() {
  const refreshed = await refreshAccessToken()
  if (!refreshed) return null
  return getMe()
}

export async function forgotPassword(email: string) {
  return apiPost<{ message: string }>('/auth/forgot-password', { email })
}

export async function resetPassword(token: string, password: string) {
  return apiPost<{ message: string }>('/auth/reset-password', { token, password })
}

export async function updateProfile(input: ProfileInput) {
  return apiPatch<UserProfile>('/auth/profile', input)
}

export async function updateMyProfile(input: ProfileInput) {
  return apiPatch<UserProfile>('/auth/profile', input)
}

export async function changePassword(currentPassword: string, newPassword: string) {
  await apiPatch<void>('/auth/password', { currentPassword, newPassword })
}

export async function uploadAvatar(file: File) {
  const formData = new FormData()
  formData.set('avatar', file)
  return apiUpload<{ avatarUrl: string }>('/auth/avatar', formData)
}

export type { AuthResponse, RefreshResponse }
