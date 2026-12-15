import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { WatermarkOverlay } from '../WatermarkOverlay'

describe('WatermarkOverlay', () => {
  it('renders a non-interactive decorative watermark hidden from assistive tech', () => {
    render(<WatermarkOverlay />)

    const overlay = screen.getByTestId('watermark-overlay')
    expect(overlay).toHaveAttribute('aria-hidden', 'true')
    expect(overlay.className).toContain('pointer-events-none')
    expect(overlay.className).toContain('fixed')
    expect(overlay.className).toContain('z-0')
  })
})
