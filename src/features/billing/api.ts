import { apiGet, apiPost } from '@/lib/api/client'

export type SponsorshipTier = 'INDIVIDUAL_PATRON' | 'COMMUNITY_SPONSOR' | 'EMPLOYER_PARTNER'

export interface SponsorshipPackage {
  id: SponsorshipTier
  name: string
  priceMonthlyUsd: number
  description: string
  features: string[]
  popular?: boolean
}

export interface BillingPackagesResponse {
  enabled: boolean
  packages: SponsorshipPackage[]
}

export interface CheckoutResponse {
  enabled: boolean
  sessionId: string
  url: string
  package: SponsorshipPackage
}

export const billingPackagesQueryKey = ['billing', 'packages'] as const

export async function fetchBillingPackages(): Promise<BillingPackagesResponse> {
  return apiGet<BillingPackagesResponse>('/billing/packages')
}

export async function createCheckoutSession(
  tier: SponsorshipTier,
  successUrl?: string,
  cancelUrl?: string,
): Promise<CheckoutResponse> {
  return apiPost<CheckoutResponse>('/billing/checkout', {
    tier,
    successUrl,
    cancelUrl,
  })
}
