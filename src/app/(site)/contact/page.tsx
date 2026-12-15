import type { Metadata } from 'next'
import { Clock, Mail, ShieldCheck } from 'lucide-react'
import { Badge, Breadcrumbs, Card, Container, MotionItem, MotionStagger, Reveal } from '@/components/ui'
import { ContactForm } from '@/components/contact/ContactForm'

export const metadata: Metadata = {
  title: 'Contact Us | Talora Community',
  description:
    'Have a question or feedback? Reach out to the Talora team for support or inquiries.',
}

export default function ContactPage() {
  return (
    <div className="py-12 md:py-20">
      <Container>
        <div className="mx-auto max-w-5xl">
          <Breadcrumbs
            items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
            className="mb-8"
          />

          <header className="mb-12 text-center">
            <Reveal delay={0}>
              <p className="text-sm font-semibold tracking-wider text-accent-strong uppercase">
                Get in touch
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                We are here to help
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-muted">
                Whether you are a job seeker with a question, an employer exploring our curation
                network, or someone with feedback on the platform, we would love to hear from you.
              </p>
            </Reveal>
          </header>

          <div className="grid gap-10 md:grid-cols-3">
            <MotionStagger className="space-y-6 md:col-span-1">
              <MotionItem>
                <Card variant="interactive" className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-accent-strong">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-ink">Direct Email</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    For general questions and inquiries:
                  </p>
                  <a
                    href="mailto:hello@talora.community"
                    className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                  >
                    hello@talora.community
                  </a>
                </Card>
              </MotionItem>

              <MotionItem>
                <Card variant="interactive" className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-accent-strong">
                      <Clock className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <Badge variant="trust" className="text-[11px]">
                      1 Business Day SLA
                    </Badge>
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-ink">Response Guarantee</h2>
                  <p className="mt-1 text-sm text-ink-muted leading-relaxed">
                    We personally read and answer every message sent to us within 1 business day.
                    No automated chatbots.
                  </p>
                </Card>
              </MotionItem>

              <MotionItem>
                <Card variant="interactive" className="p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2 text-trust">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-ink">Verification Support</h2>
                  <p className="mt-1 text-sm text-ink-muted leading-relaxed">
                    Hiring leads with pending verifications receive expedited priority response from our curation staff.
                  </p>
                </Card>
              </MotionItem>
            </MotionStagger>

            <Reveal delay={0.12} className="md:col-span-2">
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </Container>
    </div>
  )
}
