'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import {
  ExternalLink,
  Newspaper,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { Alert, Badge, Button, Card, EmptyState, Skeleton } from '@/components/ui'
import { deleteAdminBlogPost, fetchAdminBlogPosts } from '@/features/admin/api'
import type { AdminBlogPost } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'

export default function AdminArticlesPage() {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)

  const [deleteError, setDeleteError] = useState<string | null>(null)

  const {
    data: articles = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'blog-posts'],
    queryFn: fetchAdminBlogPosts,
  })

  async function handleDelete(article: AdminBlogPost) {
    if (!canMutate) return
    if (!window.confirm(`Delete article "${article.title}"? This cannot be undone.`)) return

    setDeleteError(null)
    try {
      await deleteAdminBlogPost(article.id)
      refetch()
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete article')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Articles CMS</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Editorial content, industry perspectives, and guides published on the Talora blog.
        </p>
      </div>

      {deleteError && (
        <Alert variant="error" title="Action Failed">
          {deleteError}
        </Alert>
      )}

      {/* Content Area */}
      {isLoading ? (
        <Card className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </Card>
      ) : isError ? (
        <Alert variant="error" title="Failed to load articles">
          <div className="mt-2 flex items-center justify-between">
            <p className="text-sm">
              {error instanceof Error ? error.message : 'An unexpected error occurred.'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        </Alert>
      ) : articles.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={<Newspaper className="h-10 w-10 text-ink-muted" />}
            title="No articles found"
            description="Editorial content published through the API will appear here."
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-ink">
              <thead className="border-b border-hairline bg-surface-2 text-xs font-semibold text-ink-muted">
                <tr>
                  <th scope="col" className="px-5 py-3">Article</th>
                  <th scope="col" className="px-5 py-3">Category</th>
                  <th scope="col" className="px-5 py-3">Author</th>
                  <th scope="col" className="px-5 py-3">Date</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {articles.map((article) => (
                  <tr key={article.id} className="hover:bg-surface-2/40 transition-colors">
                    <td className="px-5 py-4 font-medium text-ink">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/blog/${article.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded"
                        >
                          {article.title}
                        </Link>
                        {article.featured && (
                          <Badge variant="accent">Featured</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted line-clamp-1">
                        {article.excerpt}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-muted">
                      {article.category}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <div className="font-medium text-ink">{article.authorName}</div>
                      {article.authorRole && (
                        <p className="text-ink-muted">{article.authorRole}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-ink-muted">
                      {new Date(article.date).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/blog/${article.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded"
                        >
                          <span>View</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </Link>

                        {canMutate && (
                          <button
                            type="button"
                            onClick={() => handleDelete(article)}
                            className="text-ink-muted hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded p-1"
                            title="Delete article"
                            aria-label={`Delete ${article.title}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
