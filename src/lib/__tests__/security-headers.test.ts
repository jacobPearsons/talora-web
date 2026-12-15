import { describe, it, expect } from 'vitest'
import nextConfig from '../../../next.config'

describe('Security Headers', () => {
  it('resolves and returns the expected security headers for /:path*', async () => {
    expect(nextConfig.headers).toBeDefined()
    const headerConfigs = await nextConfig.headers!()
    expect(headerConfigs).toBeInstanceOf(Array)
    expect(headerConfigs.length).toBeGreaterThanOrEqual(1)

    const pathConfig = headerConfigs.find((entry) => entry.source === '/:path*')
    expect(pathConfig).toBeDefined()

    const headersMap = new Map(pathConfig!.headers.map((h) => [h.key, h.value]))

    expect(headersMap.get('X-Frame-Options')).toBe('DENY')
    expect(headersMap.get('X-Content-Type-Options')).toBe('nosniff')
    expect(headersMap.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(headersMap.get('Permissions-Policy')).toBe(
      'camera=(), microphone=(), geolocation=(), interest-cohort=()',
    )
    expect(headersMap.get('Strict-Transport-Security')).toBe(
      'max-age=63072000; includeSubDomains; preload',
    )

    const csp = headersMap.get('Content-Security-Policy')
    expect(csp).toBeDefined()

    // Verify CSP contains required directives
    expect(csp).toContain("default-src 'self'")
    expect(csp).toContain("script-src 'self' 'unsafe-eval' 'unsafe-inline'")
    expect(csp).toContain("style-src 'self' 'unsafe-inline'")
    expect(csp).toContain("img-src 'self' blob: data: https:")
    expect(csp).toContain("font-src 'self' data: https:")
    expect(csp).toContain("connect-src 'self' https: http://localhost:* ws://localhost:*")
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp).toContain("base-uri 'self'")
    expect(csp).toContain("form-action 'self'")
  })

  it('marks public brand assets as immutable while keeping authenticated areas out of caches', async () => {
    const headerConfigs = await nextConfig.headers!()

    const brandConfig = headerConfigs.find((entry) => entry.source === '/brand/:path*')
    expect(brandConfig).toBeDefined()
    expect(
      new Map(brandConfig!.headers.map((header) => [header.key, header.value])).get(
        'Cache-Control',
      ),
    ).toBe('public, max-age=31536000, immutable')

    for (const source of ['/admin/:path*', '/dashboard/:path*', '/employer-portal/:path*']) {
      const config = headerConfigs.find((entry) => entry.source === source)
      expect(config).toBeDefined()
      expect(
        new Map(config!.headers.map((header) => [header.key, header.value])).get(
          'Cache-Control',
        ),
      ).toBe('private, no-store, max-age=0, must-revalidate')
    }
  })
})
