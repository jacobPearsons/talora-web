import type { Metadata } from 'next'
import Link from 'next/link'
import { Container, Reveal } from '@/components/ui'
import { EmployerInquiryForm } from '@/components/employers/EmployerInquiryForm'

export const metadata: Metadata = {
  title: 'Employer Inquiry | Talora Community',
  description:
    'Introduce your company and open roles to the Talora curation team. Every employer is personally verified before publishing.',
}

export default function EmployerContactPage() {
  return (
    <div className="py-12 md:py-20">
      <Container>
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 text-sm text-ink-muted">
              <li>
                <Link
                  href="/employers"
                  className="hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                >
                  For Employers
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-ink" aria-current="page">
                Inquiry
              </li>
            </ol>
          </nav>

          <Reveal>
            <header className="mb-10">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                Introduce your company to Talora
              </h1>
              <p className="mt-3 text-lg text-ink-muted leading-relaxed">
                Complete the form below to share your hiring needs. A Talora curator will review
                your inquiry and schedule a brief introductory call to verify your company and
                prepare your role for our community.
              </p>
            </header>
          </Reveal>

          <Reveal delay={0.08}>
            <EmployerInquiryForm />
          </Reveal>
        </div>
      </Container>
    </div>
  )
}
