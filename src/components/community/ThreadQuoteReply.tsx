'use client'

import { Quote } from 'lucide-react'

export interface ThreadQuoteReplyProps {
  author: string
  content: string
  onQuote: (formattedQuote: string) => void
  className?: string
}

/**
 * Formats a quoted message block with standard markdown quote syntax.
 */
export function formatThreadQuote(author: string, content: string): string {
  const cleanContent = content.trim()
  const quotedLines = cleanContent
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n')
  return `> **${author}**:\n${quotedLines}\n\n`
}

/**
 * Accessible quote button trigger that formats author text into a reply block.
 */
export function ThreadQuoteReply({
  author,
  content,
  onQuote,
  className = '',
}: ThreadQuoteReplyProps) {
  function handleClick() {
    const formatted = formatThreadQuote(author, content)
    onQuote(formatted)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Quote reply by ${author}`}
      className={[
        'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-ink-muted transition-colors',
        'hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong',
        className,
      ].filter(Boolean).join(' ')}
    >
      <Quote className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Quote</span>
    </button>
  )
}
