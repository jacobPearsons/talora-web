import { describe, expect, it } from 'vitest'
import {
  defaultRouteForRole,
  resolvePostAuthPath,
  safeNextPath,
} from '../auth-redirect'

describe('safeNextPath', () => {
  it('accepts same-origin relative paths', () => {
    expect(safeNextPath('/')).toBe('/')
    expect(safeNextPath('/dashboard')).toBe('/dashboard')
    expect(safeNextPath('/jobs?q=design#results')).toBe('/jobs?q=design#results')
  })

  it('rejects absolute URLs', () => {
    expect(safeNextPath('https://evil.example/phish')).toBeNull()
    expect(safeNextPath('http://evil.example')).toBeNull()
    expect(safeNextPath('javascript:alert(1)')).toBeNull()
    expect(safeNextPath('data:text/html,hi')).toBeNull()
  })

  it('rejects protocol-relative and backslash paths', () => {
    expect(safeNextPath('//evil.example')).toBeNull()
    expect(safeNextPath('///evil.example')).toBeNull()
    expect(safeNextPath('/\\evil.example')).toBeNull()
    expect(safeNextPath('\\\\evil.example')).toBeNull()
  })

  it('rejects encoded protocol-relative and encoded backslash paths', () => {
    expect(safeNextPath('/%2F%2Fevil.example')).toBeNull()
    expect(safeNextPath('/%2f%2fevil.example')).toBeNull()
    expect(safeNextPath('/%5Cevil.example')).toBeNull()
    expect(safeNextPath('/%252F%252Fevil.example')).toBeNull()
  })

  it('rejects control characters and missing values', () => {
    expect(safeNextPath('/dashboard\nSet-Cookie: x=y')).toBeNull()
    expect(safeNextPath('/dashboard\t')).toBeNull()
    expect(safeNextPath('/%0d%0aSet-Cookie: x=y')).toBeNull()
    expect(safeNextPath('')).toBeNull()
    expect(safeNextPath(null)).toBeNull()
    expect(safeNextPath(undefined)).toBeNull()
    expect(safeNextPath('dashboard')).toBeNull()
  })

  it('keeps valid paths that contain a literal percent sign', () => {
    expect(safeNextPath('/jobs?discount=100%25')).toBe('/jobs?discount=100%25')
  })
})

describe('defaultRouteForRole', () => {
  it('sends admins and editors to the admin console', () => {
    expect(defaultRouteForRole('admin')).toBe('/admin')
    expect(defaultRouteForRole('editor')).toBe('/admin')
  })

  it('sends seekers and viewers to the dashboard', () => {
    expect(defaultRouteForRole('seeker')).toBe('/dashboard')
    expect(defaultRouteForRole('viewer')).toBe('/dashboard')
    expect(defaultRouteForRole(null)).toBe('/dashboard')
  })
})

describe('resolvePostAuthPath', () => {
  it('prefers a safe next path over the role default', () => {
    expect(resolvePostAuthPath('/applications', 'seeker')).toBe('/applications')
  })

  it('falls back to the role default for unsafe next paths', () => {
    expect(resolvePostAuthPath('https://evil.example', 'seeker')).toBe('/dashboard')
    expect(resolvePostAuthPath('//evil.example', 'admin')).toBe('/admin')
    expect(resolvePostAuthPath(null, 'editor')).toBe('/admin')
  })
})
