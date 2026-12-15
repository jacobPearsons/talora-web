import type { ReactNode } from 'react'
import { Card } from '@/components/ui/Card'
import { Reveal } from '@/components/ui/Reveal'

export const authLinkClass =
  'inline-flex min-h-11 items-center rounded-sm font-medium text-accent-strong underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas'

interface AuthFormShellProps {
  title: string
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

export function AuthFormShell({ title, description, children, footer }: AuthFormShellProps) {
  return (
    <Reveal>
      <Card padding="lg" className="relative overflow-hidden rounded-xl shadow-short">
        <span
          aria-hidden
          className="absolute inset-x-6 top-0 h-0.5 rounded-pill bg-accent-strong/40"
        />
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-3xl tracking-[-0.01em] text-ink">{title}</h1>
            {description && (
              <p className="text-sm leading-relaxed text-ink-muted">{description}</p>
            )}
          </div>
          {children}
          {footer && (
            <div className="flex flex-col gap-2 border-t border-hairline pt-4 text-sm text-ink-muted">
              {footer}
            </div>
          )}
        </div>
      </Card>
    </Reveal>
  )
}
