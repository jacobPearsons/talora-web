import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ErrorBoundary from '../error'
import GlobalError from '../global-error'

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('root error boundary', () => {
  it('renders an accessible fallback with the error digest and a recovery link', () => {
    const error = Object.assign(new Error('boom'), { digest: 'abc123' })

    render(<ErrorBoundary error={error} reset={vi.fn()} />)

    expect(
      screen.getByRole('heading', { name: /we couldn't load this page/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/unexpected error/i)
    expect(screen.getByText(/reference: abc123/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back home/i })).toHaveAttribute(
      'href',
      '/',
    )
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument()
  })

  it('calls reset when the retry button is pressed', async () => {
    const reset = vi.fn()
    const user = userEvent.setup()

    render(<ErrorBoundary error={new Error('boom')} reset={reset} />)
    await user.click(screen.getByRole('button', { name: /try again/i }))

    expect(reset).toHaveBeenCalledOnce()
  })

  it('omits the reference line when the error has no digest', () => {
    render(<ErrorBoundary error={new Error('boom')} reset={vi.fn()} />)

    expect(screen.queryByText(/reference:/i)).not.toBeInTheDocument()
  })
})

describe('global error boundary', () => {
  it('renders its own document structure with an accessible recovery action', () => {
    const error = Object.assign(new Error('boom'), { digest: 'global-1' })
    const markup = renderToStaticMarkup(
      <GlobalError error={error} reset={vi.fn()} />,
    )

    expect(markup).toContain('<html')
    expect(markup).toContain('<body')
    expect(markup).toContain('Something went wrong')
    expect(markup).toMatch(/We couldn(?:&#x27;|')t load Talora\./)
    expect(markup).toContain('role="alert"')
    expect(markup).toContain('Reference: global-1')
    expect(markup).toContain('href="/"')
  })

  it('calls reset when the retry button is pressed', async () => {
    const reset = vi.fn()
    const user = userEvent.setup()

    render(<GlobalError error={new Error('boom')} reset={reset} />)
    await user.click(screen.getByRole('button', { name: /try again/i }))

    expect(reset).toHaveBeenCalledOnce()
  })
})
