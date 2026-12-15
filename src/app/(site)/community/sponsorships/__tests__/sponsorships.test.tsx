import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import SponsorshipsPage from '../page'
import * as billingApi from '@/features/billing/api'

vi.mock('@/features/billing/api', () => ({
  billingPackagesQueryKey: ['billing', 'packages'],
  fetchBillingPackages: vi.fn(),
  createCheckoutSession: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/community/sponsorships',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}))

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockPackagesData: billingApi.BillingPackagesResponse = {
  enabled: true,
  packages: [
    {
      id: 'INDIVIDUAL_PATRON',
      name: 'Individual Patron',
      priceMonthlyUsd: 19,
      description: 'Directly sponsor independent job curation and community stewardship.',
      features: ['Supporter badge on member profile', 'Early RSVP access to virtual masterclasses'],
    },
    {
      id: 'COMMUNITY_SPONSOR',
      name: 'Community Sponsor',
      priceMonthlyUsd: 99,
      popular: true,
      description: 'Champion engineering leadership and workshops.',
      features: ['All Individual Patron perks included', 'Community sponsor logo badge on forum'],
    },
    {
      id: 'EMPLOYER_PARTNER',
      name: 'Employer Partner',
      priceMonthlyUsd: 299,
      description: 'Accelerate high-signal technical hiring.',
      features: ['Verified candidate review portal', 'Direct candidate CV downloads'],
    },
  ],
}

describe('Community Sponsorships Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(billingApi.fetchBillingPackages).mockResolvedValue(mockPackagesData)
  })

  it('renders sponsorship packages with pricing and benefits', async () => {
    renderWithClient(<SponsorshipsPage />)

    expect(screen.getByText('Back Independent Craft & Verified Hiring')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Individual Patron')).toBeInTheDocument()
      expect(screen.getByText('Community Sponsor')).toBeInTheDocument()
      expect(screen.getByText('Employer Partner')).toBeInTheDocument()
    })

    expect(screen.getByText('$19')).toBeInTheDocument()
    expect(screen.getByText('$99')).toBeInTheDocument()
    expect(screen.getByText('$299')).toBeInTheDocument()
    expect(screen.getByText('Most Popular')).toBeInTheDocument()
  })

  it('renders capability comparison table', async () => {
    renderWithClient(<SponsorshipsPage />)

    await waitFor(() => {
      expect(screen.getByText('Compare Tier Benefits')).toBeInTheDocument()
    })

    expect(screen.getByText('Early RSVP access to virtual masterclasses')).toBeInTheDocument()
    expect(screen.getByText('Verified candidate review portal')).toBeInTheDocument()
  })

  it('initiates checkout session when choosing a plan', async () => {
    vi.mocked(billingApi.createCheckoutSession).mockResolvedValue({
      enabled: true,
      sessionId: 'cs_test_123',
      url: 'https://checkout.stripe.com/pay/cs_test_123',
      package: mockPackagesData.packages[1],
    })

    renderWithClient(<SponsorshipsPage />)

    await waitFor(() => {
      expect(screen.getByText('Community Sponsor')).toBeInTheDocument()
    })

    const buttons = screen.getAllByRole('button', { name: 'Choose Plan' })
    fireEvent.click(buttons[1])

    await waitFor(() => {
      expect(billingApi.createCheckoutSession).toHaveBeenCalledWith('COMMUNITY_SPONSOR')
    })
  })

  it('opens custom partnership inquiry drawer and submits inquiry', async () => {
    renderWithClient(<SponsorshipsPage />)

    await waitFor(() => {
      expect(screen.getByText('Back Independent Craft & Verified Hiring')).toBeInTheDocument()
    })

    const inquiryBtn = screen.getByRole('button', { name: /submit custom partnership inquiry/i })
    fireEvent.click(inquiryBtn)

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Partner & Sponsorship Inquiry')).toBeInTheDocument()
  })
})
