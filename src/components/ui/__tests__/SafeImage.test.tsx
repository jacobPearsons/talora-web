import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SafeImage } from '../SafeImage'

function fallback() {
  return <span>Fallback initials</span>
}

function imageSrc(img: HTMLImageElement): string {
  return decodeURIComponent(img.getAttribute('src') ?? '')
}

describe('SafeImage', () => {
  it('renders an optimized image for https sources', () => {
    render(
      <SafeImage
        src="https://cdn.example.com/company-logo.png"
        alt="Company logo"
        width={44}
        height={44}
        fallback={fallback()}
      />,
    )

    const img = screen.getByRole('img', { name: 'Company logo' })
    expect(imageSrc(img as HTMLImageElement)).toContain('https://cdn.example.com/company-logo.png')
    expect(screen.queryByText('Fallback initials')).not.toBeInTheDocument()
  })

  it('renders the fallback when no source is available', () => {
    render(
      <SafeImage src={null} alt="Company logo" width={44} height={44} fallback={fallback()} />,
    )

    expect(screen.getByText('Fallback initials')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Company logo' })).not.toBeInTheDocument()
  })

  it('rejects insecure sources and renders the fallback', () => {
    render(
      <SafeImage
        src="http://insecure.example.com/company-logo.png"
        alt="Company logo"
        width={44}
        height={44}
        fallback={fallback()}
      />,
    )

    expect(screen.getByText('Fallback initials')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Company logo' })).not.toBeInTheDocument()
  })

  it('falls back when the image fails to load', () => {
    render(
      <SafeImage
        src="https://cdn.example.com/company-logo.png"
        alt="Company logo"
        width={44}
        height={44}
        fallback={fallback()}
      />,
    )

    fireEvent.error(screen.getByRole('img', { name: 'Company logo' }))

    expect(screen.getByText('Fallback initials')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Company logo' })).not.toBeInTheDocument()
  })
})
