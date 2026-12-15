import type { TaloraRole } from '@/lib/auth-provider'

const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/
const ABSOLUTE_SCHEME = /^[a-z][a-z0-9+.-]*:/i

function isUnsafePath(value: string): boolean {
  return (
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    CONTROL_CHARACTERS.test(value) ||
    ABSOLUTE_SCHEME.test(value)
  )
}

export function safeNextPath(value: string | null | undefined): string | null {
  if (typeof value !== 'string' || value.length === 0) return null
  if (isUnsafePath(value)) return null

  let decoded = value
  for (let pass = 0; pass < 2; pass += 1) {
    try {
      decoded = decodeURIComponent(decoded)
    } catch {
      break
    }
    if (isUnsafePath(decoded)) return null
  }

  return value
}

export function defaultRouteForRole(role: TaloraRole | null | undefined): string {
  return role === 'admin' || role === 'editor' ? '/admin' : '/dashboard'
}

export function resolvePostAuthPath(
  next: string | null | undefined,
  role: TaloraRole | null | undefined,
): string {
  return safeNextPath(next) ?? defaultRouteForRole(role)
}
