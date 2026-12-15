import { useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import { focusRing } from './styles'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  hint?: string
}

function slugify(value?: string): string {
  return (value || 'textarea')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function Textarea({
  label,
  error,
  hint,
  id,
  className,
  required,
  ...rest
}: TextareaProps) {
  const reactId = useId()
  const textareaId = id ?? `${slugify(label)}-${reactId}`
  const errorId = `${textareaId}-error`
  const hintId = `${textareaId}-hint`
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={textareaId} className="text-sm font-medium text-ink">
        {label}
        {required && (
          <span aria-hidden className="ml-0.5 text-error">
            *
          </span>
        )}
      </label>
      <textarea
        id={textareaId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`min-h-32 rounded-md border bg-surface-1 px-3 py-2 text-base text-ink placeholder:text-ink-muted disabled:cursor-not-allowed disabled:opacity-60 sm:text-[15px] ${focusRing} ${error ? 'border-error' : 'border-ink-subtle'} ${className ?? ''}`}
        {...rest}
      />
      {hint && !error && (
        <p id={hintId} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}
