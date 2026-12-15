import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setAccessToken } from '@/lib/api/client'
import {
  AuthProvider,
  clearRoleCookie,
  normalizeUser,
  useAuth,
  type TaloraUser,
} from '../auth-provider'

const amara: TaloraUser = {
  id: 'u1',
  name: 'Amara',
  email: 'amara@example.com',
  role: 'seeker',
}

const apiUser = { ...amara, role: 'SEEKER', permissions: [] }

function Probe() {
  const { user, loading, refresh, logout } = useAuth()
  const [signOutResult, setSignOutResult] = useState<string | null>(null)
  return (
    <div>
      {loading ? <p>loading</p> : <p>{user ? user.name : 'anonymous'}</p>}
      <button onClick={() => void refresh()}>refresh</button>
      <button
        onClick={() => {
          void logout().then((ok) =>
            setSignOutResult(ok ? 'signed out' : 'sign-out failed'),
          )
        }}
      >
        logout
      </button>
      {signOutResult ? <p>{signOutResult}</p> : null}
    </div>
  )
}

function renderAuth({
  initialUser = null,
  client = new QueryClient(),
}: {
  initialUser?: TaloraUser | null
  client?: QueryClient
} = {}) {
  render(
    <QueryClientProvider client={client}>
      <AuthProvider initialUser={initialUser}>
        <Probe />
      </AuthProvider>
    </QueryClientProvider>,
  )
  return client
}

function jsonResponse(payload: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => payload,
  }
}

function bootSession(me: unknown = apiUser) {
  return vi.fn(async (url: string) => {
    if (url === '/api/auth/refresh') {
      return jsonResponse({ success: true, data: { accessToken: 'access-token' } })
    }
    if (url === '/api/auth/me') {
      return jsonResponse({ success: true, data: me })
    }
    if (url === '/api/auth/logout') {
      return jsonResponse({ success: true, data: { message: 'Logged out' } })
    }
    throw new Error(`Unexpected fetch: ${url}`)
  })
}

function headerValue(call: unknown[], name: string) {
  const init = call[1] as { headers?: Headers }
  return init.headers?.get(name) ?? null
}

describe('AuthProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    setAccessToken(null)
    clearRoleCookie()
  })

  it('falls back to anonymous when refresh is unauthorized', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ success: false, error: 'No refresh token' }, false, 401),
    )
    vi.stubGlobal('fetch', fetchMock)
    renderAuth()
    await waitFor(() => expect(screen.getByText('anonymous')).toBeInTheDocument())
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/refresh',
      expect.objectContaining({ method: 'POST', credentials: 'same-origin' }),
    )
  })

  it('exposes the authenticated user after refresh and /auth/me', async () => {
    vi.stubGlobal('fetch', bootSession())
    renderAuth()
    await waitFor(() => expect(screen.getByText('Amara')).toBeInTheDocument())
  })

  it('normalizes uppercase API roles for the guard', () => {
    expect(normalizeUser(apiUser)?.role).toBe('seeker')
    expect(normalizeUser({ ...apiUser, role: 'EDITOR' })?.role).toBe('editor')
  })

  it('treats malformed JSON as anonymous', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url === '/api/auth/refresh') {
          return jsonResponse({ success: true, data: { accessToken: 'token' } })
        }
        return {
          ok: true,
          status: 200,
          json: async () => {
            throw new SyntaxError('Unexpected token')
          },
        }
      }),
    )
    renderAuth()
    await waitFor(() => expect(screen.getByText('anonymous')).toBeInTheDocument())
  })

  it('treats a schema-invalid user as anonymous', async () => {
    vi.stubGlobal('fetch', bootSession({ ...apiUser, email: 'not-an-email' }))
    renderAuth()
    await waitFor(() => expect(screen.getByText('anonymous')).toBeInTheDocument())
  })

  it('sends the in-memory access token to /auth/me', async () => {
    const fetchMock = bootSession()
    vi.stubGlobal('fetch', fetchMock)
    renderAuth()
    await waitFor(() => expect(screen.getByText('Amara')).toBeInTheDocument())

    const meCall = fetchMock.mock.calls.find(([url]) => url === '/api/auth/me')
    expect(meCall).toBeDefined()
    expect(headerValue(meCall!, 'authorization')).toBe('Bearer access-token')
    const meInit = (meCall as unknown[])[1]
    expect(meInit).toEqual(
      expect.objectContaining({ credentials: 'same-origin', cache: 'no-store' }),
    )
  })

  it('renders an initialUser without a loading state', () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    renderAuth({ initialUser: amara })
    expect(screen.getByText('Amara')).toBeInTheDocument()
    expect(screen.queryByText('loading')).not.toBeInTheDocument()
  })

  it('clears the user when an explicit refresh fails', async () => {
    let calls = 0
    const fetchMock = vi.fn(async () => {
      calls += 1
      if (calls === 1) {
        return jsonResponse({ success: true, data: { accessToken: 'access-token' } })
      }
      if (calls === 2) {
        return jsonResponse({ success: true, data: apiUser })
      }
      throw new Error('network down')
    })
    vi.stubGlobal('fetch', fetchMock)
    renderAuth({ initialUser: amara })
    await waitFor(() => expect(screen.getByText('Amara')).toBeInTheDocument())

    await userEvent.click(screen.getByRole('button', { name: 'refresh' }))

    await waitFor(() => expect(screen.getByText('anonymous')).toBeInTheDocument())
    expect(screen.queryByText('loading')).not.toBeInTheDocument()
  })

  it('preserves the initial user when the mount request rejects', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('network down'))
    vi.stubGlobal('fetch', fetchMock)
    renderAuth({ initialUser: amara })

    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(screen.getByText('Amara')).toBeInTheDocument()
    expect(screen.queryByText('loading')).not.toBeInTheDocument()
    expect(screen.queryByText('anonymous')).not.toBeInTheDocument()
  })

  it('logs out, clears local state, and empties the query cache', async () => {
    const client = new QueryClient()
    client.setQueryData(['probe'], 'cached')
    const fetchMock = bootSession()
    vi.stubGlobal('fetch', fetchMock)

    renderAuth({ client })
    await waitFor(() => expect(screen.getByText('Amara')).toBeInTheDocument())
    expect(client.getQueryCache().getAll()).toHaveLength(1)

    await userEvent.click(screen.getByRole('button', { name: 'logout' }))

    await waitFor(() => expect(screen.getByText('signed out')).toBeInTheDocument())
    expect(screen.getByText('anonymous')).toBeInTheDocument()
    const logoutCall = fetchMock.mock.calls.find(([url]) => url === '/api/auth/logout')
    expect(logoutCall).toBeDefined()
    expect(headerValue(logoutCall!, 'authorization')).toBe('Bearer access-token')
    expect(client.getQueryCache().getAll()).toHaveLength(0)
  })

  it('reports failure and clears local state on a non-ok logout response', async () => {
    const client = new QueryClient()
    client.setQueryData(['probe'], 'cached')
    const fetchMock = vi.fn(async (url: string) => {
      if (url === '/api/auth/refresh') {
        return jsonResponse({ success: true, data: { accessToken: 'token' } })
      }
      if (url === '/api/auth/me') return jsonResponse({ success: true, data: apiUser })
      if (url === '/api/auth/logout') {
        return jsonResponse({ success: false, error: 'Server error' }, false, 500)
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)

    renderAuth({ client })
    await waitFor(() => expect(screen.getByText('Amara')).toBeInTheDocument())

    await userEvent.click(screen.getByRole('button', { name: 'logout' }))

    await waitFor(() => expect(screen.getByText('sign-out failed')).toBeInTheDocument())
    expect(screen.getByText('anonymous')).toBeInTheDocument()
    expect(client.getQueryCache().getAll()).toHaveLength(0)
  })

  it('reports failure and clears local state when the logout request rejects', async () => {
    const client = new QueryClient()
    client.setQueryData(['probe'], 'cached')
    let logoutAttempted = false
    const fetchMock = vi.fn(async (url: string) => {
      if (url === '/api/auth/refresh') {
        return jsonResponse({ success: true, data: { accessToken: 'token' } })
      }
      if (url === '/api/auth/me') return jsonResponse({ success: true, data: apiUser })
      if (url === '/api/auth/logout') {
        logoutAttempted = true
        throw new Error('network down')
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)

    renderAuth({ client })
    await waitFor(() => expect(screen.getByText('Amara')).toBeInTheDocument())

    await userEvent.click(screen.getByRole('button', { name: 'logout' }))

    await waitFor(() => expect(screen.getByText('sign-out failed')).toBeInTheDocument())
    expect(logoutAttempted).toBe(true)
    expect(screen.getByText('anonymous')).toBeInTheDocument()
    expect(client.getQueryCache().getAll()).toHaveLength(0)
  })
})
