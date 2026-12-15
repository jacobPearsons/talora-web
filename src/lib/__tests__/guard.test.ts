import { describe, expect, it } from 'vitest'
import { resolveGuard } from '../guard'

describe('resolveGuard', () => {
  it('lets anonymous visitors browse public routes', () => {
    expect(resolveGuard('/jobs', null)).toBeNull()
  })

  it('redirects anonymous visitors away from the seeker dashboard', () => {
    expect(resolveGuard('/dashboard/saved', null)).toBe('/login?next=%2Fdashboard%2Fsaved')
  })

  it('allows seekers into the dashboard', () => {
    expect(resolveGuard('/dashboard', 'seeker')).toBeNull()
  })

  it('restricts admin routes to admin and editor', () => {
    expect(resolveGuard('/admin/jobs', 'seeker')).toBe('/login?next=%2Fadmin%2Fjobs')
    expect(resolveGuard('/admin/jobs', 'editor')).toBeNull()
    expect(resolveGuard('/admin/jobs', 'admin')).toBeNull()
  })

  it('does not treat unrelated prefixes as protected', () => {
    expect(resolveGuard('/administrator', null)).toBeNull()
    expect(resolveGuard('/dashboard-settings', null)).toBeNull()
    expect(resolveGuard('/community-notes', null)).toBeNull()
  })

  it('locks the community area behind account registration until signed in', () => {
    expect(resolveGuard('/community', null)).toBe('/signup?next=%2Fcommunity')
    expect(resolveGuard('/community/members', null)).toBe('/signup?next=%2Fcommunity%2Fmembers')
    expect(resolveGuard('/community/forum/thread/abc', null)).toBe(
      '/signup?next=%2Fcommunity%2Fforum%2Fthread%2Fabc',
    )
    expect(resolveGuard('/community', 'seeker')).toBeNull()
    expect(resolveGuard('/community/members', 'admin')).toBeNull()
    expect(resolveGuard('/community/events', 'viewer')).toBeNull()
  })

  it('protects the exact admin and dashboard roots', () => {
    expect(resolveGuard('/admin', null)).toBe('/login?next=%2Fadmin')
    expect(resolveGuard('/admin', 'seeker')).toBe('/login?next=%2Fadmin')
    expect(resolveGuard('/admin', 'editor')).toBeNull()
    expect(resolveGuard('/admin', 'admin')).toBeNull()

    expect(resolveGuard('/dashboard', null)).toBe('/login?next=%2Fdashboard')
    expect(resolveGuard('/dashboard', 'viewer')).toBeNull()
  })
})
