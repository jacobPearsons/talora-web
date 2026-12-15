'use client'

import { useQueryClient } from '@tanstack/react-query'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { z } from 'zod'
import { refreshAccessToken, setAccessToken } from '@/lib/api/client'
import type { UserProfile } from '@/lib/api/types'
import { getMe, logout as logoutRequest } from '@/features/auth/api'

export type TaloraRole = 'seeker' | 'admin' | 'editor' | 'viewer'

export interface TaloraUser {
  id: string
  name: string
  email: string
  role: TaloraRole
  username?: string | null
  avatarUrl?: string | null
  headline?: string | null
  location?: string | null
  skills?: string[]
  salaryMin?: number | null
  salaryMax?: number | null
  currency?: string | null
  remoteOnly?: boolean | null
  employmentType?: string | null
  bio?: string | null
  phone?: string | null
  resumePath?: string | null
  resumeFileName?: string | null
}

export type AuthUser = TaloraUser

interface AuthContextValue {
  user: TaloraUser | null
  loading: boolean
  refresh: () => Promise<void>
  setSession: (profile: UserProfile | TaloraUser, accessToken: string) => TaloraUser | null
  logout: () => Promise<boolean>
}

const roleSchema = z
  .string()
  .transform((value) => value.toLowerCase())
  .pipe(z.enum(['seeker', 'admin', 'editor', 'viewer']))

const taloraUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  role: roleSchema,
  username: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
  headline: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  skills: z.array(z.string()).optional(),
  salaryMin: z.number().nullable().optional(),
  salaryMax: z.number().nullable().optional(),
  currency: z.string().nullable().optional(),
  remoteOnly: z.boolean().nullable().optional(),
  employmentType: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  resumePath: z.string().nullable().optional(),
  resumeFileName: z.string().nullable().optional(),
})

const authPayloadSchema = z.union([
  z.object({ user: taloraUserSchema }),
  taloraUserSchema,
])

const ROLE_COOKIE = 'talora_role'
const ROLE_COOKIE_MAX_AGE = 7 * 24 * 60 * 60

const AuthContext = createContext<AuthContextValue | null>(null)

export function normalizeUser(payload: unknown): TaloraUser | null {
  const parsed = authPayloadSchema.safeParse(payload)
  if (!parsed.success) return null
  return 'user' in parsed.data ? parsed.data.user : parsed.data
}

export function writeRoleCookie(role: TaloraRole) {
  if (typeof document === 'undefined') return
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${ROLE_COOKIE}=${role}; Path=/; SameSite=Lax; Max-Age=${ROLE_COOKIE_MAX_AGE}${secure}`
}

export function clearRoleCookie() {
  if (typeof document === 'undefined') return
  document.cookie = `${ROLE_COOKIE}=; Path=/; SameSite=Lax; Max-Age=0`
}

async function loadSession(options: { preserveOnFailure: boolean }) {
  if (!(await refreshAccessToken())) {
    return options.preserveOnFailure ? undefined : null
  }

  try {
    return normalizeUser(await getMe())
  } catch {
    return options.preserveOnFailure ? undefined : null
  }
}

export function AuthProvider({
  children,
  initialUser = null,
}: {
  children: ReactNode
  initialUser?: TaloraUser | null
}) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<TaloraUser | null>(initialUser)
  const [loading, setLoading] = useState(initialUser === null)
  const sessionEpoch = useRef(0)

  const refresh = useCallback(async () => {
    const epoch = ++sessionEpoch.current
    setLoading(true)
    try {
      const nextUser = await loadSession({ preserveOnFailure: false })
      if (epoch !== sessionEpoch.current) return
      setUser(nextUser ?? null)
      if (nextUser) writeRoleCookie(nextUser.role)
      else clearRoleCookie()
    } finally {
      if (epoch === sessionEpoch.current) setLoading(false)
    }
  }, [])

  const setSession = useCallback((profile: UserProfile | TaloraUser, accessToken: string) => {
    sessionEpoch.current += 1
    const nextUser = normalizeUser(profile)
    if (!nextUser) return null
    setAccessToken(accessToken)
    setUser(nextUser)
    setLoading(false)
    writeRoleCookie(nextUser.role)
    return nextUser
  }, [])

  const logout = useCallback(async () => {
    sessionEpoch.current += 1
    let succeeded = false
    try {
      await logoutRequest()
      succeeded = true
    } catch {
      // Local sign-out must complete even when the request cannot reach the API.
    } finally {
      setAccessToken(null)
      clearRoleCookie()
      setUser(null)
      queryClient.clear()
    }
    return succeeded
  }, [queryClient])

  useEffect(() => {
    let alive = true
    const epoch = ++sessionEpoch.current

    loadSession({ preserveOnFailure: true })
      .then((nextUser) => {
        if (!alive || epoch !== sessionEpoch.current || nextUser === undefined) return
        setUser(nextUser)
        if (nextUser) writeRoleCookie(nextUser.role)
        else clearRoleCookie()
      })
      .catch(() => {
        // Preserve the current user (including initialUser) on a transient failure.
      })
      .finally(() => {
        if (alive && epoch === sessionEpoch.current) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, refresh, setSession, logout }),
    [user, loading, refresh, setSession, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
