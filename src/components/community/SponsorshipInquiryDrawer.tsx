'use client'

import { useState, type FormEvent } from 'react'
import { Building2, CheckCircle2, Loader2, Sparkles, X } from 'lucide-react'
import { Button, Textarea } from '@/components/ui'
import { useFocusTrap } from '@/components/ui/use-focus-trap'

export interface SponsorshipInquiryDrawerProps {
  initialTier?: string
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

const SPONSORSHIP_TIERS = [
  'Founding Partner ($15k/yr)',
  'Ecosystem Sponsor ($5k/event)',
  'Community Patron ($1.2k/mo)',
  'Custom Bespoke Partnership',
]

export function SponsorshipInquiryDrawer({
  initialTier = 'Ecosystem Sponsor',
  isOpen,
  onClose,
  onSuccess,
}: SponsorshipInquiryDrawerProps) {
  const [selectedTier, setSelectedTier] = useState(initialTier)
  const [companyName, setCompanyName] = useState('')
  const [workEmail, setWorkEmail] = useState('')
  const [objectives, setObjectives] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  // Validation errors
  const [companyError, setCompanyError] = useState<string | null>(null)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [objectivesError, setObjectivesError] = useState<string | null>(null)

  const drawerRef = useFocusTrap(isOpen, onClose)

  if (!isOpen) return null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    let hasError = false
    if (!companyName.trim()) {
      setCompanyError('Company name is required')
      hasError = true
    } else {
      setCompanyError(null)
    }

    if (!workEmail.trim() || !workEmail.includes('@') || !workEmail.includes('.')) {
      setEmailError('Valid work email is required')
      hasError = true
    } else {
      setEmailError(null)
    }

    if (!objectives.trim()) {
      setObjectivesError('Please describe your partnership objectives')
      hasError = true
    } else {
      setObjectivesError(null)
    }

    if (hasError) return

    setIsSubmitting(true)
    // Simulate brief network submission
    await new Promise((resolve) => setTimeout(resolve, 300))
    setIsSubmitting(false)
    setIsSuccess(true)
    onSuccess?.()
  }

  function handleResetAndClose() {
    setIsSuccess(false)
    setCompanyName('')
    setWorkEmail('')
    setObjectives('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close sponsorship drawer"
        className="fixed inset-0 w-full cursor-default bg-ink/50 backdrop-blur-xs transition-opacity motion-reduce:transition-none"
        onClick={handleResetAndClose}
      />

      {/* Drawer Surface */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-drawer-title"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-surface-1 shadow-2xl border-l border-hairline overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline p-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-strong/10 text-accent-strong">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="inquiry-drawer-title" className="text-base font-bold text-ink">
                Partner & Sponsorship Inquiry
              </h2>
              <p className="text-xs text-ink-muted">Talora Corporate Sponsorships Team</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close inquiry drawer"
            className="rounded-md p-1.5 text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6">
          {isSuccess ? (
            <div className="space-y-4 py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-trust/10 text-trust">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-ink">Inquiry Received</h3>
              <p className="text-sm text-ink-muted leading-relaxed max-w-sm mx-auto">
                Thank you for your interest in partnering with Talora. Our community partnerships
                director will review your objectives and contact you within one business day.
              </p>
              <div className="pt-4">
                <Button variant="primary" onClick={handleResetAndClose}>
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="inquiry-tier-select" className="text-xs font-semibold text-ink">
                  Package or Tier of Interest
                </label>
                <select
                  id="inquiry-tier-select"
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(e.target.value)}
                  className="w-full rounded-md border border-hairline bg-surface-2 px-3 py-2 text-xs font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                >
                  {SPONSORSHIP_TIERS.map((tier) => (
                    <option key={tier} value={tier}>
                      {tier}
                    </option>
                  ))}
                  {/* Keep fallback if initialTier was custom passed */}
                  {!SPONSORSHIP_TIERS.includes(selectedTier) && (
                    <option value={selectedTier}>{selectedTier}</option>
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inquiry-company-name" className="text-xs font-semibold text-ink">
                  Company Name <span className="text-error">*</span>
                </label>
                <input
                  id="inquiry-company-name"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Stripe, Linear, Datadog"
                  className={[
                    'w-full rounded-md border bg-surface-2 px-3 py-2 text-xs text-ink placeholder:text-ink-muted',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong',
                    companyError ? 'border-error' : 'border-hairline',
                  ].join(' ')}
                />
                {companyError && <p className="text-[11px] text-error">{companyError}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inquiry-work-email" className="text-xs font-semibold text-ink">
                  Work Email <span className="text-error">*</span>
                </label>
                <input
                  id="inquiry-work-email"
                  type="email"
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  placeholder="partnerships@company.com"
                  className={[
                    'w-full rounded-md border bg-surface-2 px-3 py-2 text-xs text-ink placeholder:text-ink-muted',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong',
                    emailError ? 'border-error' : 'border-hairline',
                  ].join(' ')}
                />
                {emailError && <p className="text-[11px] text-error">{emailError}</p>}
              </div>

              <div className="space-y-1.5">
                <Textarea
                  id="inquiry-objectives"
                  label="Audience & Partnership Objectives"
                  required
                  rows={4}
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                  placeholder="Tell us what you are looking to achieve: hiring senior systems talent, hosting technical workshops, or showcasing dev tools..."
                  error={objectivesError || undefined}
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>Submit Sponsorship Inquiry</span>
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
