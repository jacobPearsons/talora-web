import type { ApiEnvelope, ApiFailure, ApiSuccess, Pagination } from './types'

const API_BASE = '/api'

let accessToken: string | null = null
let refreshPromise: Promise<boolean> | null = null

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function getAccessToken() {
  return accessToken
}

async function parseEnvelope<T>(response: Response): Promise<ApiEnvelope<T>> {
  if (response.status === 204) {
    return { success: true, data: undefined as T }
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new ApiError(
      response.ok ? 'The server returned an unreadable response' : 'Request failed',
      response.status,
    )
  }

  if (
    typeof payload !== 'object' ||
    payload === null ||
    typeof (payload as { success?: unknown }).success !== 'boolean'
  ) {
    throw new ApiError('The server returned an unexpected response', response.status)
  }

  const envelope = payload as ApiEnvelope<T>
  if (!response.ok || !envelope.success) {
    const message =
      'error' in envelope && typeof envelope.error === 'string'
        ? envelope.error
        : 'Request failed'
    throw new ApiError(message, response.status)
  }

  return envelope
}

export async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const envelope = await parseEnvelope<{ accessToken: string }>(response)
      if (!envelope.success || !envelope.data?.accessToken) return false
      accessToken = envelope.data.accessToken
      return true
    } catch {
      accessToken = null
      return false
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

function shouldAttemptRefresh(path: string) {
  return ![
    '/auth/refresh',
    '/auth/login',
    '/auth/register',
    '/auth/forgot-password',
    '/auth/reset-password',
  ].some((endpoint) => path.startsWith(endpoint))
}

async function request<T>(path: string, init: RequestInit, retry = true): Promise<ApiSuccess<T>> {
  const headers = new Headers(init.headers)
  if (!(init.body instanceof FormData) && init.body !== undefined && !headers.has('content-type')) {
    headers.set('content-type', 'application/json')
  }
  headers.set('accept', 'application/json')
  if (accessToken) headers.set('authorization', `Bearer ${accessToken}`)

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      credentials: 'same-origin',
      cache: 'no-store',
    })
  } catch {
    throw new ApiError('We could not reach the server. Please try again.', 0)
  }

  if (response.status === 401 && retry && shouldAttemptRefresh(path)) {
    if (await refreshAccessToken()) return request<T>(path, init, false)
    accessToken = null
  }

  return (await parseEnvelope<T>(response)) as ApiSuccess<T>
}

export async function apiFetch<T>(path: string, init: RequestInit = {}) {
  return request<T>(path, init)
}

export async function apiGet<T>(path: string) {
  return (await apiFetch<T>(path)).data
}

export async function apiGetPage<T>(path: string): Promise<{
  items: T[]
  pagination: Pagination
}> {
  const envelope = await apiFetch<T[]>(path)
  return {
    items: envelope.data,
    pagination: envelope.pagination ?? { total: envelope.data.length, cursor: null },
  }
}

export async function apiPost<T>(path: string, body?: unknown) {
  return (
    await apiFetch<T>(path, {
      method: 'POST',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  ).data
}

export async function apiPatch<T>(path: string, body?: unknown) {
  return (
    await apiFetch<T>(path, {
      method: 'PATCH',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  ).data
}

export async function apiPut<T>(path: string, body?: unknown) {
  return (
    await apiFetch<T>(path, {
      method: 'PUT',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  ).data
}

export async function apiDelete(path: string) {
  await apiFetch<void>(path, { method: 'DELETE' })
}

export async function apiUpload<T>(path: string, formData: FormData) {
  const envelope = await apiFetch<T>(path, { method: 'POST', body: formData })
  return envelope.data
}

export function isApiFailure(value: unknown): value is ApiFailure {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    (value as { success: unknown }).success === false
  )
}
