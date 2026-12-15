export type GuardRole = 'seeker' | 'admin' | 'editor' | 'viewer'

const GUARD_ROLES: readonly GuardRole[] = ['seeker', 'admin', 'editor', 'viewer']

export function isGuardRole(value: string | null): value is GuardRole {
  return value !== null && GUARD_ROLES.some((role) => role === value)
}

function matchesBase(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`)
}

function loginRedirect(pathname: string): string {
  return `/login?next=${encodeURIComponent(pathname)}`
}

function registerRedirect(pathname: string): string {
  return `/signup?next=${encodeURIComponent(pathname)}`
}

export function resolveGuard(pathname: string, role: GuardRole | null): string | null {
  if (matchesBase(pathname, '/admin')) {
    return role === 'admin' || role === 'editor' ? null : loginRedirect(pathname)
  }
  if (matchesBase(pathname, '/dashboard')) {
    return role ? null : loginRedirect(pathname)
  }
  if (matchesBase(pathname, '/community')) {
    return role ? null : registerRedirect(pathname)
  }
  return null
}
