import type { ZodError } from 'zod'

export function collectFieldErrors<K extends string>(
  error: ZodError,
  keys: readonly K[],
): Partial<Record<K, string>> {
  const result: Partial<Record<K, string>> = {}

  for (const issue of error.issues) {
    const key = issue.path[0]
    if (typeof key !== 'string') continue
    if (!(keys as readonly string[]).includes(key)) continue
    if (result[key as K]) continue
    result[key as K] = issue.message
  }

  return result
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message
  }
  return 'Something went wrong. Please try again.'
}
