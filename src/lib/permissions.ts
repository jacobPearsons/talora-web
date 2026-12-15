import type { TaloraRole } from '@/lib/auth-provider'

export function isStaff(role: TaloraRole | null | undefined): boolean {
  return role === 'admin' || role === 'editor' || role === 'viewer'
}

export function canMutateContent(role: TaloraRole | null | undefined): boolean {
  return role === 'admin' || role === 'editor'
}

export function canManageUsers(role: TaloraRole | null | undefined): boolean {
  return role === 'admin'
}

export function isViewerOnly(role: TaloraRole | null | undefined): boolean {
  return role === 'viewer'
}
