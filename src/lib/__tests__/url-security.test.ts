import { describe, expect, it, vi, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { safeExternalHref } from '../images'
import { GET } from '@/app/api/[...path]/route'

describe('URL & BFF Proxy Security', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('safeExternalHref', () => {
    it('allows valid http and https URLs', () => {
      expect(safeExternalHref('https://github.com/talora')).toBe('https://github.com/talora')
      expect(safeExternalHref('http://example.com/docs?v=1')).toBe('http://example.com/docs?v=1')
    })

    it('rejects javascript:, data:, vbscript:, relative, and malformed URLs', () => {
      expect(safeExternalHref('javascript:alert(1)')).toBeNull()
      expect(safeExternalHref('  JAVASCRIPT:alert(document.cookie)  ')).toBeNull()
      expect(safeExternalHref('data:text/html,<script>alert(1)</script>')).toBeNull()
      expect(safeExternalHref('vbscript:msgbox(1)')).toBeNull()
      expect(safeExternalHref('//evil.example/phish')).toBeNull()
      expect(safeExternalHref('/internal/path')).toBeNull()
      expect(safeExternalHref('')).toBeNull()
      expect(safeExternalHref(null)).toBeNull()
    })
  })

  describe('BFF Proxy path containment', () => {
    it('rejects dot-segment path traversal attempts before hitting upstream', async () => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch')
      const req = new NextRequest('http://localhost:3000/api/../../health')

      const res = await GET(req, { params: Promise.resolve({ path: ['..', '..', 'health'] }) })

      expect(res.status).toBe(400)
      expect(fetchSpy).not.toHaveBeenCalled()
    })

    it('rejects backslashes and control characters in proxy path segments', async () => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch')
      const req = new NextRequest('http://localhost:3000/api/jobs')

      const res = await GET(req, { params: Promise.resolve({ path: ['jobs\\..\\admin'] }) })

      expect(res.status).toBe(400)
      expect(fetchSpy).not.toHaveBeenCalled()
    })
  })
})
