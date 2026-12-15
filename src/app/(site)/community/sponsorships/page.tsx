'use client'

import { Suspense, useState } from 'react'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  AlertCircle,
  Building,
  Check,
  CheckCircle2,
  Heart,
  Loader2,
  Minus,
  Zap,
} from 'lucide-react'
import { Alert, Badge, Button, Skeleton } from '@/components/ui'
import { BRAND_ASSETS } from '@/brand'
import { SponsorshipInquiryDrawer } from '@/components/community/SponsorshipInquiryDrawer'
import {
  billingPackagesQueryKey,
  createCheckoutSession,
  fetchBillingPackages,
  type SponsorshipTier,
} from '@/features/billing/api'

const COMPARISON_ROWS = [
  {
    feature: 'Supporter badge on member profile',
    patron: true,
    sponsor: true,
    employer: true,
  },
  {
    feature: 'Early RSVP access to virtual masterclasses',
    patron: true,
    sponsor: true,
    employer: true,
  },
  {
    feature: 'Weekly curated hiring signals digest',
    patron: true,
    sponsor: true,
    employer: true,
  },
  {
    feature: 'Community sponsor logo badge on forum',
    patron: false,
    sponsor: true,
    employer: true,
  },
  {
    feature: 'Host virtual tech talks & community AMAs',
    patron: false,
    sponsor: true,
    employer: true,
  },
  {
    feature: 'Direct messaging with prospective mentees',
    patron: false,
    sponsor: true,
    employer: true,
  },
  {
    feature: 'Verified candidate review portal',
    patron: false,
    sponsor: false,
    employer: true,
  },
  {
    feature: 'Priority 4-point employer verification SLA',
    patron: false,
    sponsor: false,
    employer: true,
  },
  {
    feature: 'Direct candidate CV and resume downloads',
    patron: false,
    sponsor: false,
    employer: true,
  },
]

function SponsorshipsContent() {
  const searchParams = useSearchParams()
  const statusParam = searchParams.get('status')
  const [subscribingTier, setSubscribingTier] = useState<SponsorshipTier | null>(null)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [isInquiryDrawerOpen, setIsInquiryDrawerOpen] = useState(false)
  const [selectedInquiryTier, setSelectedInquiryTier] = useState('Founding Partner ($15k/yr)')

  const {
    data: billingData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: billingPackagesQueryKey,
    queryFn: fetchBillingPackages,
  })

  const checkoutMutation = useMutation({
    mutationFn: (tier: SponsorshipTier) => createCheckoutSession(tier),
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url
      }
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : 'Failed to start checkout.'
      setCheckoutError(message)
      setSubscribingTier(null)
    },
  })

  function handleSubscribe(tier: SponsorshipTier) {
    setSubscribingTier(tier)
    setCheckoutError(null)
    checkoutMutation.mutate(tier)
  }

  const packages = billingData?.packages ?? []

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="rounded-2xl border border-hairline bg-surface-1 p-8 md:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Badge variant="accent">Talora Community Sponsorships</Badge>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Back Independent Craft & Verified Hiring
            </h2>
            <p className="text-base leading-relaxed text-ink-muted">
              Talora is independently operated. We decline low-quality automated aggregators and verify
              every employer by hand. Sponsoring directly empowers senior practitioners and shelters
              our community from algorithmic noise.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-hairline bg-surface-2 shadow-sm">
              <Image
                src={BRAND_ASSETS.greenhouseObservatory.src}
                alt={BRAND_ASSETS.greenhouseObservatory.alt}
                width={BRAND_ASSETS.greenhouseObservatory.width}
                height={BRAND_ASSETS.greenhouseObservatory.height}
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Query Param Status Notice */}
      {statusParam === 'success' && (
        <Alert variant="success">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              Thank you for your sponsorship! Your support directly sustains human curation and
              engineering community programs.
            </span>
          </div>
        </Alert>
      )}

      {statusParam === 'cancelled' && (
        <Alert variant="info">
          <span>Checkout was cancelled. You have not been charged.</span>
        </Alert>
      )}

      {checkoutError && (
        <Alert variant="error">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{checkoutError}</span>
          </div>
        </Alert>
      )}

      {/* Pricing Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-hairline bg-surface-1 p-8 space-y-6">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-16 w-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
              </div>
              <Skeleton className="h-11 w-full rounded-md" />
            </div>
          ))}
        </div>
      ) : error ? (
        <Alert variant="error">
          <div className="flex flex-col gap-2">
            <span>Failed to load sponsorship options.</span>
            <div>
              <Button size="sm" variant="ghost" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          </div>
        </Alert>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {packages.map((pkg) => {
            const isSubscribing = subscribingTier === pkg.id && checkoutMutation.isPending
            const isPopular = pkg.popular

            return (
              <div
                key={pkg.id}
                className={[
                  'relative flex flex-col justify-between rounded-2xl border p-8 shadow-xs transition-shadow hover:shadow-md',
                  isPopular
                    ? 'border-accent-strong bg-surface-1 ring-1 ring-accent-strong'
                    : 'border-hairline bg-surface-1',
                ].join(' ')}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-accent-strong px-3 py-1 text-xs font-semibold text-canvas shadow-xs">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold text-ink">{pkg.name}</h2>
                      {pkg.id === 'INDIVIDUAL_PATRON' && (
                        <Heart className="h-5 w-5 text-accent-strong" />
                      )}
                      {pkg.id === 'COMMUNITY_SPONSOR' && (
                        <Zap className="h-5 w-5 text-accent-strong" />
                      )}
                      {pkg.id === 'EMPLOYER_PARTNER' && (
                        <Building className="h-5 w-5 text-trust" />
                      )}
                    </div>
                    <p className="mt-2 text-xs text-ink-muted leading-relaxed min-h-10">
                      {pkg.description}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-ink">
                      ${pkg.priceMonthlyUsd}
                    </span>
                    <span className="text-xs text-ink-muted">/ month</span>
                  </div>

                  <div className="border-t border-hairline pt-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3">
                      Included Benefits
                    </p>
                    <ul className="space-y-2.5 text-xs text-ink">
                      {pkg.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-trust shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-8">
                  <Button
                    variant={isPopular ? 'primary' : 'secondary'}
                    size="lg"
                    className="w-full"
                    onClick={() => handleSubscribe(pkg.id)}
                    disabled={isSubscribing}
                  >
                    {isSubscribing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Initiating...
                      </>
                    ) : (
                      'Choose Plan'
                    )}
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Enterprise & Custom Inquiries Banner */}
      <div className="rounded-2xl border border-hairline bg-surface-1 p-6 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 shadow-xs">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-ink">Bespoke Enterprise & Ecosystem Partnerships</h3>
          <p className="text-xs text-ink-muted max-w-xl">
            Seeking multi-quarter brand alignments, co-hosted engineering roundtables, or custom candidate pipelines?
            Our partnerships team designs tailored sponsorship programs.
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setSelectedInquiryTier('Founding Partner ($15k/yr)')
            setIsInquiryDrawerOpen(true)
          }}
          className="shrink-0"
        >
          Submit Custom Partnership Inquiry &rarr;
        </Button>
      </div>

      {/* Feature Comparison Table */}
      <div className="space-y-6 pt-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-ink">Compare Tier Benefits</h2>
          <p className="text-xs text-ink-muted">
            Detailed breakdown of what is included across each sponsorship package.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface-1 shadow-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-hairline bg-surface-2 text-ink-muted uppercase tracking-wider font-semibold">
                <th className="px-6 py-4">Capability / Benefit</th>
                <th className="px-6 py-4 text-center">Patron ($19)</th>
                <th className="px-6 py-4 text-center">Community ($99)</th>
                <th className="px-6 py-4 text-center">Employer ($299)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-surface-2/60 transition-colors">
                  <th scope="row" className="px-6 py-3.5 font-medium text-ink">{row.feature}</th>
                  <td className="px-6 py-3.5 text-center">
                    {row.patron ? (
                      <Check className="h-4 w-4 text-trust mx-auto" aria-label="Included" />
                    ) : (
                      <Minus className="h-4 w-4 text-ink-muted/40 mx-auto" aria-label="Not included" />
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-center">
                    {row.sponsor ? (
                      <Check className="h-4 w-4 text-trust mx-auto" aria-label="Included" />
                    ) : (
                      <Minus className="h-4 w-4 text-ink-muted/40 mx-auto" aria-label="Not included" />
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-center">
                    {row.employer ? (
                      <Check className="h-4 w-4 text-trust mx-auto" aria-label="Included" />
                    ) : (
                      <Minus className="h-4 w-4 text-ink-muted/40 mx-auto" aria-label="Not included" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sponsorship Inquiry Drawer */}
      <SponsorshipInquiryDrawer
        isOpen={isInquiryDrawerOpen}
        initialTier={selectedInquiryTier}
        onClose={() => setIsInquiryDrawerOpen(false)}
      />
    </div>
  )
}

export default function SponsorshipsPage() {
  return (
    <Suspense fallback={<div className="py-12"><Skeleton className="h-64 w-full" /></div>}>
      <SponsorshipsContent />
    </Suspense>
  )
}
