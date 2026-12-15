export function safeImageSrc(src: string | null | undefined): string | null {
  const value = src?.trim()
  if (!value) return null

  if (value.startsWith('//')) return `https:${value}`
  if (value.startsWith('/')) return value
  if (value.startsWith('data:image/') || value.startsWith('blob:')) return value

  try {
    return new URL(value).protocol === 'https:' ? value : null
  } catch {
    return null
  }
}

export function safeExternalHref(href: string | null | undefined): string | null {
  const value = href?.trim()
  if (!value || /[\u0000-\u001f\u007f]/.test(value)) return null
  if (value.startsWith('/') || value.startsWith('//')) return null

  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null
  } catch {
    return null
  }
}
