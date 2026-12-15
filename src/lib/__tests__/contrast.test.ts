import { describe, expect, it } from 'vitest'
import tokens from '@talora/tokens/tokens.json'
import { contrastRatio, meetsAA } from '../contrast'

describe('Talora design tokens', () => {
  it('keeps ink on canvas at WCAG AA in both themes', () => {
    expect(meetsAA(tokens.light.ink, tokens.light.canvas)).toBe(true)
    expect(meetsAA(tokens.dark.ink, tokens.dark.canvas)).toBe(true)
  })

  it('keeps muted text at WCAG AA in both themes', () => {
    expect(meetsAA(tokens.light.inkMuted, tokens.light.canvas)).toBe(true)
    expect(meetsAA(tokens.dark.inkMuted, tokens.dark.canvas)).toBe(true)
  })

  it('uses accent-strong for amber text and keeps it AA', () => {
    expect(meetsAA(tokens.light.accentStrong, tokens.light.canvas)).toBe(true)
    expect(meetsAA(tokens.dark.accentStrong, tokens.dark.canvas)).toBe(true)
  })

  it('documents decorative amber as below AA for body text', () => {
    expect(contrastRatio(tokens.light.accent, tokens.light.canvas)).toBeLessThan(4.5)
  })

  it('keeps status badge text at WCAG AA where tokens permit', () => {
    const pairs = [
      [tokens.light.inkMuted, tokens.light.surface2],
      [tokens.light.canvas, tokens.light.accentStrong],
      [tokens.light.canvas, tokens.light.trust],
      [tokens.light.canvas, tokens.light.error],
      [tokens.dark.inkMuted, tokens.dark.surface2],
      [tokens.dark.canvas, tokens.dark.accentStrong],
      [tokens.dark.canvas, tokens.dark.trust],
      [tokens.dark.canvas, tokens.dark.error],
      [tokens.dark.canvas, tokens.dark.warning],
    ]

    for (const [foreground, background] of pairs) {
      expect(meetsAA(foreground, background)).toBe(true)
    }
  })

  it('documents the light warning badge as below AA', () => {
    expect(meetsAA(tokens.light.canvas, tokens.light.warning)).toBe(false)
  })

  it('keeps interactive button text at WCAG AA in both themes', () => {
    const pairs = [
      [tokens.light.canvas, tokens.light.ink],
      [tokens.light.ink, tokens.light.surface2],
      [tokens.light.canvas, tokens.light.accentStrong],
      [tokens.light.inkMuted, tokens.light.canvas],
      [tokens.dark.canvas, tokens.dark.ink],
      [tokens.dark.ink, tokens.dark.surface2],
      [tokens.dark.canvas, tokens.dark.accentStrong],
      [tokens.dark.inkMuted, tokens.dark.canvas],
    ]

    for (const [foreground, background] of pairs) {
      expect(meetsAA(foreground, background)).toBe(true)
    }
  })
})
