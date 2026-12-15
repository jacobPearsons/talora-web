import { apiGet } from '@/lib/api/client'
import { safeServerGet, safeServerPage } from '@/lib/api/server'
import type { BlogPost, Pagination } from '@/lib/api/types'

export interface BlogListParams {
  category?: string
  q?: string
  cursor?: string
  take?: number
}

export function buildBlogQueryString(params?: BlogListParams): string {
  if (!params) return ''
  const searchParams = new URLSearchParams()
  if (params.category) searchParams.set('category', params.category)
  if (params.q) searchParams.set('q', params.q)
  if (params.cursor) searchParams.set('cursor', params.cursor)
  if (params.take) searchParams.set('take', String(params.take))
  const qs = searchParams.toString()
  return qs ? `?${qs}` : ''
}

export async function fetchBlogPosts(
  params?: BlogListParams,
): Promise<{ items: BlogPost[]; pagination: Pagination }> {
  return safeServerPage<BlogPost>(`/blog-posts${buildBlogQueryString(params)}`)
}

export async function fetchBlogPost(slug: string): Promise<BlogPost | null> {
  return safeServerGet<BlogPost>(`/blog-posts/${slug}`)
}

export async function clientListBlogPosts(params?: BlogListParams) {
  const qs = buildBlogQueryString(params)
  return apiGet<BlogPost[]>(`/blog-posts${qs}`)
}
