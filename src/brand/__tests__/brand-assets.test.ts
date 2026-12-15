import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BRAND_ASSETS } from '../index'

describe('Marketing Picture Brand Assets', () => {
  const publicDir = resolve(__dirname, '../../../public')

  it('defines metadata for all 5 core marketing picture assets', () => {
    const keys = Object.keys(BRAND_ASSETS)
    expect(keys).toEqual([
      'heroGateway',
      'verificationInspection',
      'signalDossier',
      'mentorshipSalon',
      'greenhouseObservatory',
    ])
  })

  it('verifies that every referenced public asset exists on disk', () => {
    for (const [key, asset] of Object.entries(BRAND_ASSETS)) {
      expect(asset.src.startsWith('/brand/')).toBe(true)
      expect(asset.width).toBeGreaterThan(1000)
      expect(asset.height).toBeGreaterThan(700)
      expect(asset.alt.length).toBeGreaterThan(20)

      const absolutePath = resolve(publicDir, asset.src.replace(/^\//, ''))
      expect(
        existsSync(absolutePath),
        `Asset file for ${key} must exist at ${absolutePath}`,
      ).toBe(true)
    }
  })
})
