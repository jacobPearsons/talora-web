'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { BookOpen, Calendar, Clock, Search, X } from 'lucide-react'
import { Badge, Button, Card, EmptyState, focusRing } from '@/components/ui'
import type { BlogPost } from '@/lib/api/types'

interface BlogExplorerProps {
  posts: BlogPost[]
  initialQuery?: string
  initialCategory?: string
}

function formatDate(dateInput: string | Date): string {
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return ''
  }
}

export function BlogExplorer({
  posts,
  initialQuery = '',
  initialCategory = 'All',
}: BlogExplorerProps) {
  const router = useRouter()
  const pathname = usePathname()

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category).filter(Boolean))).sort()
    return ['All', ...unique]
  }, [posts])

  const normalizedInitialCategory =
    initialCategory && categories.includes(initialCategory) ? initialCategory : 'All'

  const [query, setQuery] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState(normalizedInitialCategory)

  function updateFilters(nextQuery: string, nextCategory: string) {
    setQuery(nextQuery)
    setSelectedCategory(nextCategory)

    const params = new URLSearchParams()
    const trimmed = nextQuery.trim()
    if (trimmed) params.set('q', trimmed)
    if (nextCategory && nextCategory !== 'All') params.set('category', nextCategory)
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const filteredPosts = useMemo(() => {
    const term = query.trim().toLowerCase()
    return posts.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false
      }
      if (!term) return true
      const searchable = [
        post.title,
        post.excerpt,
        post.content,
        post.category,
        post.author?.name ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return searchable.includes(term)
    })
  }, [posts, query, selectedCategory])

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-xl border border-hairline bg-surface-1 p-4 md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => updateFilters(e.target.value, selectedCategory)}
              placeholder="Search essays by topic, technology, or author..."
              aria-label="Search blog posts"
              className={`h-11 w-full rounded-lg border border-hairline bg-canvas pl-10 pr-11 text-base text-ink placeholder:text-ink-subtle sm:text-sm ${focusRing}`}
            />
            {query.trim().length > 0 && (
              <button
                type="button"
                onClick={() => updateFilters('', selectedCategory)}
                aria-label="Clear search"
                className={`absolute top-1/2 right-0 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-r-lg text-ink-muted transition-colors hover:text-ink ${focusRing}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p className="text-sm text-ink-muted md:shrink-0" aria-live="polite">
            {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'} shown
          </p>
        </div>

        <div
          className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
          aria-label="Filter by category"
        >
          {categories.map((category) => {
            const active = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                onClick={() => updateFilters(query, category)}
                aria-pressed={active}
                className={`inline-flex min-h-11 shrink-0 snap-start items-center rounded-full border px-4 text-sm font-medium transition-colors ${focusRing} ${
                  active
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-hairline bg-canvas text-ink-muted hover:border-ink-subtle hover:text-ink'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="mx-auto max-w-lg py-6">
          <EmptyState
            icon={BookOpen}
            title="No matching articles"
            description="No essays matched your current search term or category filter. Try broadening your keywords."
            action={
              <Button
                type="button"
                variant="secondary"
                onClick={() => updateFilters('', 'All')}
              >
                Clear filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <Card
              key={post.id}
              variant="interactive"
              className="flex flex-col overflow-hidden"
            >
              {post.image ? (
                <div className="relative aspect-video w-full overflow-hidden bg-surface-2">
                  <Image
                    src={post.image}
                    alt=""
                    fill
                    className="object-cover transition-transform duration-300 hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              ) : (
                <div className="flex aspect-video w-full items-center justify-center bg-surface-2 text-ink-muted">
                  <BookOpen className="h-8 w-8" aria-hidden="true" />
                </div>
              )}

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="neutral">{post.category}</Badge>
                  <div className="flex items-center gap-1 text-xs text-ink-muted">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{post.readTime} min read</span>
                  </div>
                </div>

                <h2 className="mt-4 text-xl font-semibold text-ink line-clamp-2">
                  <Link
                    href={`/blog/${post.slug}`}
                    className={`rounded transition-colors hover:text-accent-strong ${focusRing}`}
                  >
                    {post.title}
                  </Link>
                </h2>

                <p className="mt-2 text-sm text-ink-muted line-clamp-3 leading-relaxed">
                  {post.excerpt}
                </p>

                <div className="mt-auto pt-6 flex items-center justify-between border-t border-hairline text-xs text-ink-muted">
                  <div className="flex items-center gap-2">
                    {post.author.avatar ? (
                      <Image
                        src={post.author.avatar}
                        alt=""
                        width={24}
                        height={24}
                        className="h-6 w-6 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-surface-2 text-[10px] font-bold flex items-center justify-center text-ink">
                        {post.author.name[0]}
                      </div>
                    )}
                    <span className="font-medium text-ink">{post.author.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    <time dateTime={typeof post.date === 'string' ? post.date : undefined}>
                      {formatDate(post.date)}
                    </time>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
