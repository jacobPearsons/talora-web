import { describe, expect, it } from 'vitest'
import { safeImageSrc } from '../images'

describe('safeImageSrc', () => {
  it('returns null for missing or blank values', () => {
    expect(safeImageSrc(null)).toBeNull()
    expect(safeImageSrc(undefined)).toBeNull()
    expect(safeImageSrc('')).toBeNull()
    expect(safeImageSrc('   ')).toBeNull()
  })

  it('allows local, https, data, and blob sources', () => {
    expect(safeImageSrc('/brand/talora-mark.svg')).toBe('/brand/talora-mark.svg')
    expect(safeImageSrc('https://cdn.example.com/logo.png')).toBe(
      'https://cdn.example.com/logo.png',
    )
    expect(safeImageSrc('//cdn.example.com/logo.png')).toBe('https://cdn.example.com/logo.png')
    expect(safeImageSrc('data:image/png;base64,abc')).toBe('data:image/png;base64,abc')
    expect(safeImageSrc('blob:https://talora.local/123')).toBe('blob:https://talora.local/123')
  })

  it('rejects insecure, unsupported, and malformed sources', () => {
    expect(safeImageSrc('http://cdn.example.com/logo.png')).toBeNull()
    expect(safeImageSrc('ftp://cdn.example.com/logo.png')).toBeNull()
    expect(safeImageSrc('javascript:alert(1)')).toBeNull()
    expect(safeImageSrc('not a url')).toBeNull()
  })
})
