'use client'

import { useState, type FormEvent } from 'react'
import { MessageSquare, Send } from 'lucide-react'
import { Alert, Button, Textarea } from '@/components/ui'
import { addApplicationNote } from '@/features/admin/api'
import type { ApplicationNote } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'

interface StaffNotesListProps {
  applicationId: string
  notes?: ApplicationNote[]
  onNoteAdded?: () => void
}

function formatNoteDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

export function StaffNotesList({
  applicationId,
  notes = [],
  onNoteAdded,
}: StaffNotesListProps) {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)

  const [noteBody, setNoteBody] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAddNote(e: FormEvent) {
    e.preventDefault()
    if (!canMutate || isPending) return

    const trimmed = noteBody.trim()
    if (!trimmed) return

    setIsPending(true)
    setError(null)

    try {
      await addApplicationNote(applicationId, trimmed)
      setNoteBody('')
      onNoteAdded?.()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save note')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 border-b border-hairline pb-2">
        <MessageSquare className="h-4 w-4 text-accent-strong" aria-hidden="true" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Internal Staff Notes ({notes.length})
        </h3>
      </div>

      {error && (
        <Alert variant="error" title="Note Error">
          {error}
        </Alert>
      )}

      {/* Notes Thread */}
      {notes.length === 0 ? (
        <p className="py-4 text-xs text-ink-muted">
          No internal notes added yet. Document candidate screening or background review.
        </p>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => {
            const authorName = note.author?.name || 'Talora Staff'
            return (
              <div
                key={note.id}
                className="rounded-lg border border-hairline bg-surface-2/40 p-3 text-xs"
              >
                <div className="flex items-center justify-between text-ink-muted">
                  <span className="font-semibold text-ink">{authorName}</span>
                  <span>{formatNoteDate(note.createdAt)}</span>
                </div>
                <p className="mt-1.5 whitespace-pre-line text-ink leading-relaxed">
                  {note.body}
                </p>
              </div>
            )
          })}
        </div>
      )}

      {/* Add Note Form */}
      {canMutate ? (
        <form onSubmit={handleAddNote} className="space-y-2 pt-2">
          <Textarea
            label="Add Internal Note"
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            placeholder="Document screening notes, questions for the employer, or reference feedback..."
            rows={2}
            disabled={isPending}
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={isPending || !noteBody.trim()}
              aria-busy={isPending}
            >
              <Send className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              {isPending ? 'Saving...' : 'Add Note'}
            </Button>
          </div>
        </form>
      ) : (
        <p className="pt-2 text-xs text-ink-muted italic">
          Staff notes are read-only for Viewer role.
        </p>
      )}
    </div>
  )
}
