import Link from 'next/link'
import { Lock, MessageSquare, Pin } from 'lucide-react'
import { Badge, SafeImage, focusRing } from '@/components/ui'
import type { ForumCategory, ForumThread } from '@/features/community/types'

export interface ThreadCardProps {
  thread: ForumThread
}

export const CATEGORY_LABELS: Record<ForumCategory, string> = {
  GENERAL: 'General',
  CAREER_GROWTH: 'Career Growth',
  TECH_ARCHITECTURE: 'Tech Architecture',
  HIRING_INSIGHTS: 'Hiring Insights',
  INTERVIEW_PREP: 'Interview Prep',
}

export function formatCategory(cat: ForumCategory): string {
  return CATEGORY_LABELS[cat] || cat
}

export function ThreadCard({ thread }: ThreadCardProps) {
  const authorName = thread.author?.name || 'Community Member'
  const authorInitial = (authorName.trim().charAt(0) || 'M').toUpperCase()
  const replyCount = thread._count?.posts ?? thread.posts?.length ?? 0

  const formattedDate = new Date(thread.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  return (
    <article
      data-testid={`thread-card-${thread.id}`}
      className="flex flex-col justify-between rounded-lg border border-hairline bg-surface-1 p-5 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-short motion-reduce:transform-none sm:p-6"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {thread.pinned && (
            <Badge variant="accent" className="flex items-center gap-1 font-semibold">
              <Pin className="h-3 w-3" aria-hidden="true" />
              <span>Pinned</span>
            </Badge>
          )}
          {thread.locked && (
            <Badge variant="warning" className="flex items-center gap-1">
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Locked</span>
            </Badge>
          )}
          <Badge variant="neutral">{formatCategory(thread.category)}</Badge>
          <span className="text-ink-muted">{formattedDate}</span>
        </div>

        <h2 className="text-lg font-semibold text-ink hover:text-accent-strong">
          <Link
            href={`/community/forum/thread/${thread.slug}`}
            className={`rounded-sm ${focusRing}`}
          >
            {thread.title}
          </Link>
        </h2>

        <p className="line-clamp-2 text-sm text-ink-muted leading-relaxed">
          {thread.content}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3.5 text-xs text-ink-muted">
        <div className="flex items-center gap-2">
          <SafeImage
            src={thread.author?.avatarUrl}
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 rounded-full border border-hairline object-cover"
            fallback={
              <div
                aria-hidden="true"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-ink"
              >
                {authorInitial}
              </div>
            }
          />
          <span className="font-medium text-ink">{authorName}</span>
        </div>

        <div className="flex items-center gap-1.5 text-ink-muted">
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
          </span>
        </div>
      </div>
    </article>
  )
}
