'use client'

import { Suspense, useCallback, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { MessageSquare, Plus, Search, X } from 'lucide-react'
import { Alert, Button, EmptyState, Skeleton, focusRing } from '@/components/ui'
import { CreateThreadModal } from '@/components/community/CreateThreadModal'
import { ThreadCard } from '@/components/community/ThreadCard'
import { fetchForumThreads } from '@/features/community/api'
import type { ForumCategory } from '@/features/community/types'
import { useAuth } from '@/lib/auth-provider'

const CATEGORY_TABS: { value: 'ALL' | ForumCategory; label: string }[] = [
  { value: 'ALL', label: 'All Discussions' },
  { value: 'GENERAL', label: 'General' },
  { value: 'CAREER_GROWTH', label: 'Career Growth' },
  { value: 'TECH_ARCHITECTURE', label: 'Tech Architecture' },
  { value: 'HIRING_INSIGHTS', label: 'Hiring Insights' },
  { value: 'INTERVIEW_PREP', label: 'Interview Prep' },
]

type SortOption = 'activity' | 'replies' | 'oldest'

function ForumOverviewContent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const urlCategoryParam = searchParams?.get('category')
  const initialCategory: 'ALL' | ForumCategory = useMemo(() => {
    if (
      urlCategoryParam &&
      CATEGORY_TABS.some((t) => t.value === urlCategoryParam)
    ) {
      return urlCategoryParam as ForumCategory
    }
    return 'ALL'
  }, [urlCategoryParam])

  const { user } = useAuth()
  const [prevInitialCategory, setPrevInitialCategory] = useState<'ALL' | ForumCategory>(initialCategory)
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ForumCategory>(initialCategory)
  const [sortBy, setSortBy] = useState<SortOption>('activity')
  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  // Keep local selection synced if URL parameter changes externally
  if (prevInitialCategory !== initialCategory) {
    setPrevInitialCategory(initialCategory)
    setSelectedCategory(initialCategory)
  }

  const handleCategorySelect = useCallback(
    (cat: 'ALL' | ForumCategory) => {
      setSelectedCategory(cat)
      const params = new URLSearchParams()
      if (cat !== 'ALL') {
        params.set('category', cat)
      }
      const qs = params.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router],
  )

  const {
    data: threadsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['community', 'forum', 'threads'],
    queryFn: () => fetchForumThreads(),
  })

  const threads = useMemo(() => threadsData || [], [threadsData])

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (selectedCategory !== 'ALL' && t.category !== selectedCategory) {
        return false
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const matchesTitle = t.title.toLowerCase().includes(query)
        const matchesContent = t.content.toLowerCase().includes(query)
        const matchesAuthor = t.author?.name?.toLowerCase().includes(query)
        if (!matchesTitle && !matchesContent && !matchesAuthor) {
          return false
        }
      }
      return true
    })
  }, [threads, selectedCategory, searchQuery])

  const sortedThreads = useMemo(() => {
    const list = [...filteredThreads]
    if (sortBy === 'replies') {
      list.sort((a, b) => {
        const aReplies = a._count?.posts ?? a.posts?.length ?? 0
        const bReplies = b._count?.posts ?? b.posts?.length ?? 0
        return bReplies - aReplies
      })
    } else if (sortBy === 'oldest') {
      list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    } else {
      // 'activity': pinned threads first, then latest updated/created
      list.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
        const aTime = new Date(a.updatedAt || a.createdAt).getTime()
        const bTime = new Date(b.updatedAt || b.createdAt).getTime()
        return bTime - aTime
      })
    }
    return list
  }, [filteredThreads, sortBy])

  function handleStartDiscussion() {
    if (!user) {
      router.push('/login?next=%2Fcommunity%2Fforum')
      return
    }
    setIsCreateOpen(true)
  }

  return (
    <div className="space-y-8">
      {/* Search and Action Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search discussions"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search discussions by topic, keyword, or author..."
            className={`h-11 w-full rounded-md border border-hairline bg-surface-1 py-2 pl-9 pr-12 text-sm text-ink placeholder:text-ink-muted ${focusRing}`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className={`absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-surface-2 hover:text-ink ${focusRing}`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <Button
          variant="primary"
          onClick={handleStartDiscussion}
          className="shrink-0 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Start Discussion</span>
        </Button>
      </div>

      {/* Category Pills & Sort Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter discussions by category"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {CATEGORY_TABS.map((filter) => {
            const isSelected = selectedCategory === filter.value
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleCategorySelect(filter.value)}
                className={[
                  'inline-flex min-h-11 shrink-0 items-center rounded-pill px-3.5 py-1.5 text-xs font-medium transition-colors',
                  focusRing,
                  isSelected
                    ? 'bg-ink text-canvas font-semibold'
                    : 'bg-surface-1 text-ink-muted hover:bg-surface-2 hover:text-ink border border-hairline',
                ].join(' ')}
              >
                {filter.label}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="forum-sort-select" className="text-xs text-ink-muted">
            Sort by:
          </label>
          <select
            id="forum-sort-select"
            aria-label="Sort discussions"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className={`min-h-11 rounded-md border border-hairline bg-surface-1 py-2 px-3 text-xs text-ink ${focusRing}`}
          >
            <option value="activity">Latest Activity</option>
            <option value="replies">Most Replies</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {sortedThreads.length} {sortedThreads.length === 1 ? 'discussion' : 'discussions'}{' '}
        match your filters
      </p>

      {/* Main Content Area */}
      {isLoading ? (
        <div data-testid="forum-loading" className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-hairline bg-surface-1 p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-20 rounded-pill" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <div className="flex items-center justify-between pt-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <Alert variant="error" title="Discussions currently unavailable">
          <p>We could not load community discussions. Please try again.</p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        </Alert>
      ) : sortedThreads.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={searchQuery ? 'No matching discussions' : 'No discussions yet'}
          description={
            searchQuery
              ? `No discussions matched "${searchQuery}". Try broadening your search or switching categories.`
              : 'Be the first to start a conversation in this category.'
          }
          action={
            <Button variant="primary" onClick={handleStartDiscussion}>
              Start a Discussion
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-ink-muted">
            <span>
              Showing {sortedThreads.length}{' '}
              {sortedThreads.length === 1 ? 'discussion' : 'discussions'}
            </span>
          </div>
          <div className="grid gap-4">
            {sortedThreads.map((thread) => (
              <ThreadCard key={thread.id} thread={thread} />
            ))}
          </div>
        </div>
      )}

      {/* Create Modal */}
      <CreateThreadModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          refetch()
        }}
      />
    </div>
  )
}

export default function ForumOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12">
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <ForumOverviewContent />
    </Suspense>
  )
}
