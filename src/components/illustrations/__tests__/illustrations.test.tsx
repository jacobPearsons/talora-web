import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  GreenhouseObservatoryIllustration,
  HeroGatewayIllustration,
  MentorshipSalonIllustration,
  SignalDossierIllustration,
  VerificationArtisanIllustration,
} from '../index'

describe('Marketing Illustrations', () => {
  describe('HeroGatewayIllustration', () => {
    it('renders with default accessible title and viewBox', () => {
      render(<HeroGatewayIllustration />)
      const svg = screen.getByRole('img', { name: /human gateway to quiet work/i })
      expect(svg).toBeInTheDocument()
      expect(svg).toHaveAttribute('viewBox', '0 0 600 500')
      expect(svg.querySelector('title')).toHaveTextContent('The Human Gateway to Quiet Work')
    })

    it('accepts custom title and className', () => {
      render(
        <HeroGatewayIllustration
          title="Custom Hero Gateway"
          className="custom-class"
          data-testid="hero-svg"
        />,
      )
      const svg = screen.getByTestId('hero-svg')
      expect(svg).toHaveClass('custom-class')
      expect(svg.querySelector('title')).toHaveTextContent('Custom Hero Gateway')
    })
  })

  describe('VerificationArtisanIllustration', () => {
    it('renders with default accessible title and viewBox', () => {
      render(<VerificationArtisanIllustration />)
      const svg = screen.getByRole('img', { name: /4-point human inspection workbench/i })
      expect(svg).toBeInTheDocument()
      expect(svg).toHaveAttribute('viewBox', '0 0 520 420')
      expect(svg.querySelector('title')).toHaveTextContent(
        'The 4-Point Human Inspection Workbench',
      )
    })

    it('accepts custom title and className', () => {
      render(
        <VerificationArtisanIllustration
          title="Custom Verification Desk"
          className="test-artisan-class"
          data-testid="artisan-svg"
        />,
      )
      const svg = screen.getByTestId('artisan-svg')
      expect(svg).toHaveClass('test-artisan-class')
      expect(svg.querySelector('title')).toHaveTextContent('Custom Verification Desk')
    })
  })

  describe('SignalDossierIllustration', () => {
    it('renders with default accessible title and viewBox', () => {
      render(<SignalDossierIllustration />)
      const svg = screen.getByRole('img', { name: /signal over noise/i })
      expect(svg).toBeInTheDocument()
      expect(svg).toHaveAttribute('viewBox', '0 0 560 400')
      expect(svg.querySelector('title')).toHaveTextContent(
        'Signal Over Noise: The Three Curated Resumes',
      )
    })

    it('accepts custom title and className', () => {
      render(
        <SignalDossierIllustration
          title="Custom Signal Dossier"
          className="test-dossier-class"
          data-testid="dossier-svg"
        />,
      )
      const svg = screen.getByTestId('dossier-svg')
      expect(svg).toHaveClass('test-dossier-class')
      expect(svg.querySelector('title')).toHaveTextContent('Custom Signal Dossier')
    })
  })

  describe('MentorshipSalonIllustration', () => {
    it('renders with default accessible title and viewBox', () => {
      render(<MentorshipSalonIllustration />)
      const svg = screen.getByRole('img', { name: /technical salon/i })
      expect(svg).toBeInTheDocument()
      expect(svg).toHaveAttribute('viewBox', '0 0 640 400')
      expect(svg.querySelector('title')).toHaveTextContent(
        'The Technical Salon: 1-on-1 Mentorship & Deep Craft',
      )
    })

    it('accepts custom title and className', () => {
      render(
        <MentorshipSalonIllustration
          title="Custom Mentorship Salon"
          className="test-salon-class"
          data-testid="salon-svg"
        />,
      )
      const svg = screen.getByTestId('salon-svg')
      expect(svg).toHaveClass('test-salon-class')
      expect(svg.querySelector('title')).toHaveTextContent('Custom Mentorship Salon')
    })
  })

  describe('GreenhouseObservatoryIllustration', () => {
    it('renders with default accessible title and viewBox', () => {
      render(<GreenhouseObservatoryIllustration />)
      const svg = screen.getByRole('img', { name: /architectural observatory/i })
      expect(svg).toBeInTheDocument()
      expect(svg).toHaveAttribute('viewBox', '0 0 640 400')
      expect(svg.querySelector('title')).toHaveTextContent(
        'The Architectural Observatory of Independent Craft',
      )
    })

    it('accepts custom title and className', () => {
      render(
        <GreenhouseObservatoryIllustration
          title="Custom Conservatory"
          className="test-observatory-class"
          data-testid="observatory-svg"
        />,
      )
      const svg = screen.getByTestId('observatory-svg')
      expect(svg).toHaveClass('test-observatory-class')
      expect(svg.querySelector('title')).toHaveTextContent('Custom Conservatory')
    })
  })
})
