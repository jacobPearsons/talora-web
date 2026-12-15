import type { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const API_INTERNAL_URL = (process.env.API_INTERNAL_URL ?? 'http://localhost:4000').replace(
  /\/$/,
  '',
)

const FORWARDED_REQUEST_HEADERS = [
  'accept',
  'accept-language',
  'authorization',
  'content-type',
  'cookie',
  'user-agent',
  'x-request-id',
]

const FORWARDED_RESPONSE_HEADERS = [
  'cache-control',
  'content-disposition',
  'content-language',
  'content-type',
  'etag',
  'last-modified',
  'location',
  'vary',
  'x-request-id',
]

type RouteContext = { params: Promise<{ path: string[] }> }

function isUnsafeSegment(segment: string): boolean {
  if (!segment || segment === '.' || segment === '..') return true
  if (segment.includes('\\') || segment.includes('?') || segment.includes('#')) return true
  if (/[\u0000-\u001f\u007f]/.test(segment)) return true
  try {
    const decoded = decodeURIComponent(segment)
    return (
      decoded === '.' ||
      decoded === '..' ||
      decoded.includes('..') ||
      decoded.includes('/') ||
      decoded.includes('\\')
    )
  } catch {
    return true
  }
}

async function proxy(request: NextRequest, context: RouteContext) {
  const { path } = await context.params
  if (!Array.isArray(path) || path.length === 0 || path.some(isUnsafeSegment)) {
    return Response.json({ success: false, error: 'Invalid API proxy path' }, { status: 400 })
  }

  const baseUrl = new URL(API_INTERNAL_URL)
  const encodedPath = path.map((segment) => encodeURIComponent(segment)).join('/')
  const target = new URL(`${baseUrl.origin}/api/${encodedPath}`)
  if (target.origin !== baseUrl.origin || !target.pathname.startsWith('/api/')) {
    return Response.json({ success: false, error: 'Invalid API proxy path' }, { status: 400 })
  }
  target.search = request.nextUrl.search

  const headers = new Headers()
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: 'manual',
    cache: 'no-store',
  })

  const responseHeaders = new Headers()
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name)
    if (value) responseHeaders.set(name, value)
  }
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append('set-cookie', cookie)
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  })
}

export const GET = proxy
export const POST = proxy
export const PUT = proxy
export const PATCH = proxy
export const DELETE = proxy
export const HEAD = proxy
export const OPTIONS = proxy
