import type { ApiEnvelope, ApiSuccess, Pagination } from './types'

const API_INTERNAL_URL = (process.env.API_INTERNAL_URL ?? 'http://localhost:4000').replace(
  /\/$/,
  '',
)

export class ServerApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ServerApiError'
  }
}

function buildUrl(path: string) {
  return `${API_INTERNAL_URL}/api${path.startsWith('/') ? path : `/${path}`}`
}

export async function serverFetch<T>(
  path: string,
  options: { revalidate?: number } = {},
): Promise<ApiSuccess<T>> {
  const response = await fetch(buildUrl(path), {
    headers: { accept: 'application/json' },
    next: { revalidate: options.revalidate ?? 60 },
  })

  if (response.status === 204) {
    return { success: true, data: undefined as T }
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new ServerApiError('The server returned an unreadable response', response.status)
  }

  if (
    typeof payload !== 'object' ||
    payload === null ||
    typeof (payload as { success?: unknown }).success !== 'boolean'
  ) {
    throw new ServerApiError('The server returned an unexpected response', response.status)
  }

  const envelope = payload as ApiEnvelope<T>
  if (!response.ok || !envelope.success) {
    const message =
      'error' in envelope && typeof envelope.error === 'string'
        ? envelope.error
        : 'Request failed'
    throw new ServerApiError(message, response.status)
  }

  return envelope
}

export async function serverGet<T>(path: string, revalidate = 60): Promise<T> {
  return (await serverFetch<T>(path, { revalidate })).data
}

export async function serverPage<T>(
  path: string,
  revalidate = 60,
): Promise<{ items: T[]; pagination: Pagination }> {
  const envelope = await serverFetch<T[]>(path, { revalidate })
  return {
    items: envelope.data,
    pagination: envelope.pagination ?? { total: envelope.data.length, cursor: null },
  }
}

export async function safeServerGet<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    return await serverGet<T>(path, revalidate)
  } catch {
    return null
  }
}

export async function safeServerPage<T>(
  path: string,
  revalidate = 60,
): Promise<{ items: T[]; pagination: Pagination }> {
  try {
    return await serverPage<T>(path, revalidate)
  } catch {
    return { items: [], pagination: { total: 0, cursor: null } }
  }
}
