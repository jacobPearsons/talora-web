import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import EmployersPage from '../page'

describe('EmployersPage', () => {
  it('renders verification highlights, comparison matrix, and the upgraded hiring goals showcase', async () => {
    render(<EmployersPage />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /hire thoughtful talent without algorithmic noise\./i,
      }),
    ).toBeInTheDocument()

    expect(screen.getByText('20 min')).toBeInTheDocument()
    expect(screen.getByText('24–48h')).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: /tell us about your hiring goals/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /submit an employer inquiry/i }),
    ).toHaveAttribute('href', '/employers/contact')
    expect(
      screen.getByRole('link', { name: /review employer standards/i }),
    ).toHaveAttribute('href', '/terms#employer-standards')
  })
})
