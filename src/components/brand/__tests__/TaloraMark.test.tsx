import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TaloraLogo } from '../TaloraLogo'
import { TaloraMark } from '../TaloraMark'

describe('Talora identity', () => {
  it('renders an accessible mark with an archway and monogram', () => {
    render(<TaloraMark />)
    const mark = screen.getByRole('img', { name: /talora/i })
    expect(mark).toHaveAttribute('viewBox', '0 0 40 40')
    expect(mark.querySelector('title')).toHaveTextContent('Talora')
  })

  it('renders the wordmark next to the mark', () => {
    render(<TaloraLogo />)
    expect(screen.getByLabelText(/talora community home/i)).toBeInTheDocument()
    expect(screen.getByText('Talora')).toBeInTheDocument()
    expect(screen.getByText('Community')).toBeInTheDocument()
  })

  it('hides the wordmark in compact mode', () => {
    render(<TaloraLogo compact />)
    expect(screen.queryByText('Community')).not.toBeInTheDocument()
  })
})
