import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ArticleShareButtons } from '../ArticleShareButtons'

describe('ArticleShareButtons', () => {
  it('copies link to clipboard and announces confirmation', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      writable: true,
      configurable: true,
    })

    render(<ArticleShareButtons title="The End of Ghost Jobs" url="https://talora.community/blog/ghost-jobs" />)

    const copyBtn = screen.getByRole('button', { name: /copy article link/i })
    await act(async () => {
      fireEvent.click(copyBtn)
    })

    expect(writeText).toHaveBeenCalledWith('https://talora.community/blog/ghost-jobs')
  })
})
