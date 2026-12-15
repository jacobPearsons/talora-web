import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const here = dirname(fileURLToPath(import.meta.url))
const root = `${resolve(here, '../../../../')}/`

function read(relativePath: string): string {
  return readFileSync(`${root}${relativePath}`, 'utf8')
}

describe('Talora brand assets', () => {
  it('ships the three brand documents', () => {
    for (const file of ['brand-identity.md', 'voice-and-messaging.md', 'logo-usage.md']) {
      expect(existsSync(`${root}docs/brand/${file}`)).toBe(true)
    }
    expect(read('docs/brand/brand-identity.md')).toContain('Curated work. Real people.')
  })

  it('ships three SVG concept boards with a 40x40 viewBox', () => {
    for (const file of ['concept-archway.svg', 'concept-interlock.svg', 'concept-aura.svg']) {
      expect(read(`docs/brand/concepts/${file}`)).toContain('viewBox="0 0 40 40"')
    }
  })

  it('ships a favicon icon', () => {
    expect(existsSync(`${root}web/src/app/icon.svg`)).toBe(true)
  })
})
