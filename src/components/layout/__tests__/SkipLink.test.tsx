import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { SkipLink } from '../SkipLink'

describe('SkipLink', () => {
  it('links to the main content landmark by default', () => {
    render(
      <>
        <SkipLink />
        <main id="main-content" tabIndex={-1}>
          Content
        </main>
      </>,
    )

    const link = screen.getByRole('link', { name: /skip to content/i })
    const main = screen.getByRole('main')

    expect(link).toHaveAttribute('href', '#main-content')
    expect(main).toHaveAttribute('id', 'main-content')
    expect(main).toHaveAttribute('tabindex', '-1')
  })

  it('supports a custom target and label', () => {
    render(<SkipLink targetId="dashboard-main" label="Skip to dashboard" />)

    expect(screen.getByRole('link', { name: 'Skip to dashboard' })).toHaveAttribute(
      'href',
      '#dashboard-main',
    )
  })

  it('is the first keyboard tab stop', async () => {
    const user = userEvent.setup()
    render(
      <>
        <SkipLink />
        <main id="main-content" tabIndex={-1}>
          Content
        </main>
        <button type="button">After content</button>
      </>,
    )

    await user.tab()

    expect(screen.getByRole('link', { name: /skip to content/i })).toHaveFocus()
  })
})
