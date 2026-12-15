'use client'

import { useState, type FormEvent } from 'react'
import { AlertCircle } from 'lucide-react'
import { Alert, Button, Dialog, Input, Textarea } from '@/components/ui'
import { createForumThread } from '@/features/community/api'
import type { ForumCategory, ForumThread } from '@/features/community/types'

export interface CreateThreadModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (thread: ForumThread) => void
}

const CATEGORIES: { value: ForumCategory; label: string }[] = [
  { value: 'GENERAL', label: 'General Discussion' },
  { value: 'CAREER_GROWTH', label: 'Career Growth' },
  { value: 'TECH_ARCHITECTURE', label: 'Tech Architecture' },
  { value: 'HIRING_INSIGHTS', label: 'Hiring Insights' },
  { value: 'INTERVIEW_PREP', label: 'Interview Prep' },
]

const FORM_ID = 'create-thread-form'

export function CreateThreadModal({ isOpen, onClose, onSuccess }: CreateThreadModalProps) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ForumCategory>('GENERAL')
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (title.trim().length < 5) {
      setError('Title must be at least 5 characters long.')
      return
    }
    if (content.trim().length < 10) {
      setError('Content must be at least 10 characters long.')
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      const created = await createForumThread({
        title: title.trim(),
        category,
        content: content.trim(),
      })
      onSuccess(created)
      setTitle('')
      setContent('')
      onClose()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to publish discussion.'
      setError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Start a Discussion"
      description="Share high-signal insights, ask questions, or discuss technical design."
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSubmitting}>
            Publish Thread
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="error" className="flex items-start gap-2 text-xs">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </Alert>
        )}

        <Input
          id="thread-title"
          label="Title"
          type="text"
          required
          hint="At least 5 characters."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Scaling Postgres Connection Pooling with PgBouncer"
          disabled={isSubmitting}
        />

        <div>
          <label
            htmlFor="thread-category"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink"
          >
            Category
          </label>
          <select
            id="thread-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ForumCategory)}
            disabled={isSubmitting}
            className="h-11 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <Textarea
          id="thread-content"
          label="Content"
          required
          hint="At least 10 characters. Include context and the trade-offs you want to discuss."
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Provide background, context, code snippets, or specific trade-offs..."
          disabled={isSubmitting}
        />
      </form>
    </Dialog>
  )
}
