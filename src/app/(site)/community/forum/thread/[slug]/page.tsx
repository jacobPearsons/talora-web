'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  Flag,
  Loader2,
  Lock,
  MessageSquare,
  Pin,
  Send,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import {
  Alert,
  Badge,
  Breadcrumbs,
  Button,
  EmptyState,
  ModalLoadingFallback,
  SafeImage,
  Skeleton,
  Textarea,
  focusRing,
} from '@/components/ui'
import { formatCategory } from '@/components/community/ThreadCard'
import { ThreadQuoteReply } from '@/components/community/ThreadQuoteReply'
import { createForumPost, fetchForumThreadBySlug } from '@/features/community/api'
import { useAuth } from '@/lib/auth-provider'

const ReportContentModal = dynamic(
  () => import('@/components/community/ReportContentModal').then((mod) => mod.ReportContentModal),
  { ssr: false, loading: () => <ModalLoadingFallback /> },
)

export default function ThreadDetailPage() {
  const router = useRouter()
  const params = useParams()
  const slug = typeof params?.slug === 'string' ? params.slug : ''
  const { user } = useAuth()

  // Reply state
  const [replyContent, setReplyContent] = useState('')
  const [isSubmittingReply, setIsSubmittingReply] = useState(false)
  const [replyError, setReplyError] = useState<string | null>(null)

  // Report state
  const [reportTarget, setReportTarget] = useState<{
    threadId?: string
    postId?: string
    title: string
  } | null>(null)
  const [reportSuccessNotice, setReportSuccessNotice] = useState(false)

  const {
    data: thread,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['community', 'forum', 'thread', slug],
    queryFn: () => fetchForumThreadBySlug(slug),
    enabled: Boolean(slug),
  })

  function handleQuote(formattedQuote: string) {
    setReplyContent((prev) => (prev ? `${prev}\n\n${formattedQuote}` : formattedQuote))
    const textarea = document.getElementById('thread-reply-input') as HTMLTextAreaElement | null
    if (textarea) {
      textarea.focus()
    }
  }

  async function handleReplySubmit(e: FormEvent) {
    e.preventDefault()
    if (!user) {
      router.push(`/login?next=%2Fcommunity%2Fforum%2Fthread%2F${encodeURIComponent(slug)}`)
      return
    }
    if (!thread) return

    const trimmed = replyContent.trim()
    if (trimmed.length < 2) {
      setReplyError('Reply must be at least 2 characters long.')
      return
    }

    setIsSubmittingReply(true)
    setReplyError(null)
    try {
      await createForumPost(thread.id, { content: trimmed })
      setReplyContent('')
      await refetch()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to submit reply.'
      setReplyError(message)
    } finally {
      setIsSubmittingReply(false)
    }
  }

  if (isLoading) {
    return (
      <div data-testid="thread-detail-loading" className="space-y-6">
        <Skeleton className="h-5 w-32" />
        <div className="rounded-lg border border-hairline bg-surface-1 p-6 space-y-4">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    )
  }

  if (error || !thread) {
    return (
      <div className="space-y-6">
        <Link
          href="/community/forum"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to discussions</span>
        </Link>
        <Alert variant="error" title="Discussion not found">
          <p>This discussion thread does not exist or may have been removed.</p>
          <div className="mt-3">
            <Link
              href="/community/forum"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-2 text-xs font-semibold text-canvas transition-colors hover:bg-ink/90"
            >
              Browse all discussions
            </Link>
          </div>
        </Alert>
      </div>
    )
  }

  const authorName = thread.author?.name || 'Community Member'
  const authorInitial = (authorName.trim().charAt(0) || 'M').toUpperCase()
  const posts = thread.posts || []

  return (
    <div className="space-y-6">
      {/* Breadcrumbs Navigation */}
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Community', href: '/community' },
          { label: 'Forum', href: '/community/forum' },
          { label: thread.title },
        ]}
      />

      {/* Back button */}
      <div>
        <Link
          href="/community/forum"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to discussions</span>
        </Link>
      </div>

      {reportSuccessNotice && (
        <Alert variant="success" title="Report submitted">
          <p>Thank you for keeping Talora safe. Our staff will review this content shortly.</p>
        </Alert>
      )}

      {/* Main Original Thread Card */}
      <article className="rounded-xl border border-hairline bg-surface-1 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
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
            <span className="text-ink-muted">
              {new Date(thread.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThreadQuoteReply
              author={authorName}
              content={thread.content}
              onQuote={handleQuote}
            />
            <button
              type="button"
              onClick={() =>
                setReportTarget({
                  threadId: thread.id,
                  title: thread.title,
                })
              }
              className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2 text-xs text-ink-muted transition-colors hover:bg-surface-2 hover:text-warning ${focusRing}`}
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Report</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {thread.title}
        </h1>

        <div className="flex items-center gap-3">
          <SafeImage
            src={thread.author?.avatarUrl}
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 rounded-full border border-hairline object-cover"
            fallback={
              <div
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-strong text-sm font-bold text-canvas"
              >
                {authorInitial}
              </div>
            }
          />
          <div>
            <p className="text-sm font-semibold text-ink">{authorName}</p>
            {thread.author?.headline && (
              <p className="text-xs text-ink-muted">{thread.author.headline}</p>
            )}
          </div>
        </div>

        <div className="prose prose-neutral max-w-none text-ink text-sm sm:text-base leading-relaxed whitespace-pre-line border-t border-hairline pt-5">
          {thread.content}
        </div>
      </article>

      {/* Replies Thread Section */}
      <section aria-labelledby="replies-heading" className="space-y-6">
        <div className="flex items-center justify-between border-b border-hairline pb-3">
          <h2 id="replies-heading" className="text-lg font-semibold text-ink flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-accent-strong" aria-hidden="true" />
            <span>Replies ({posts.length})</span>
          </h2>
        </div>

        {posts.length === 0 ? (
          <EmptyState
            title="No replies yet"
            description="Start the conversation by sharing your thoughts below."
          />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const postAuthorName = post.author?.name || 'Community Member'
              const postInitial = (postAuthorName.trim().charAt(0) || 'M').toUpperCase()
              return (
                <div
                  key={post.id}
                  data-testid={`forum-post-${post.id}`}
                  className="rounded-lg border border-hairline bg-surface-1 p-5 sm:p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <SafeImage
                        src={post.author?.avatarUrl}
                        alt=""
                        width={28}
                        height={28}
                        className="h-7 w-7 rounded-full border border-hairline object-cover"
                        fallback={
                          <div
                            aria-hidden="true"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-ink"
                          >
                            {postInitial}
                          </div>
                        }
                      />
                      <div>
                        <span className="text-xs font-semibold text-ink">{postAuthorName}</span>
                        <span className="ml-2 text-xs text-ink-muted">
                          {new Date(post.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <ThreadQuoteReply
                        author={postAuthorName}
                        content={post.content}
                        onQuote={handleQuote}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setReportTarget({
                            postId: post.id,
                            title: `reply by ${postAuthorName}`,
                          })
                        }
                        aria-label={`Report reply by ${postAuthorName}`}
                        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-surface-2 hover:text-warning ${focusRing}`}
                      >
                        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-ink leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>
                </div>
              )
            })}
          </div>
        )}

        {/* Reply Box */}
        {thread.locked ? (
          <div className="rounded-lg border border-warning/40 bg-warning/10 p-4 text-xs text-ink flex items-center gap-2">
            <Lock className="h-4 w-4 text-warning shrink-0" aria-hidden="true" />
            <span>This discussion thread has been locked by moderators. Further replies are closed.</span>
          </div>
        ) : (
          <form onSubmit={handleReplySubmit} className="space-y-4 rounded-xl border border-hairline bg-surface-1 p-6">
            {replyError && (
              <Alert variant="error" className="text-xs">
                {replyError}
              </Alert>
            )}

            <Textarea
              id="thread-reply-input"
              label="Leave a Reply"
              rows={4}
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder={
                user
                  ? 'Contribute your insight, ask a follow-up question, or share an alternative approach...'
                  : 'Log in to join the discussion and post a reply...'
              }
              disabled={isSubmittingReply}
            />

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-ink-muted">
                Keep comments constructive, substantive, and respectful.
              </span>
              <Button type="submit" variant="primary" disabled={isSubmittingReply}>
                {isSubmittingReply ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="mr-2 h-4 w-4" aria-hidden="true" />
                )}
                Post Reply
              </Button>
            </div>
          </form>
        )}
      </section>

      {/* Report Modal */}
      {reportTarget && (
        <ReportContentModal
          isOpen
          threadId={reportTarget.threadId}
          postId={reportTarget.postId}
          title={reportTarget.title}
          onClose={() => setReportTarget(null)}
          onSuccess={() => {
            setReportTarget(null)
            setReportSuccessNotice(true)
          }}
        />
      )}
    </div>
  )
}
