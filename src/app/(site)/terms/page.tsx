import type { Metadata } from 'next'
import Link from 'next/link'
import { Badge, Breadcrumbs, Container, Reveal } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Terms of Service | Talora Community',
  description:
    'Our terms of service outline community expectations, platform rules, and standards for seekers and employers.',
}

const sections = [
  { id: 'welcome', title: '1. Welcome to Talora' },
  { id: 'curation-model', title: '2. The Talora Curation Model' },
  { id: 'seeker-standards', title: '3. Seeker Standards' },
  { id: 'employer-standards', title: '4. Employer Partner Standards' },
  { id: 'acceptable-use', title: '5. Intellectual Property & Use' },
  { id: 'contact', title: '6. Questions & Contact' },
]

export default function TermsPage() {
  return (
    <div className="py-12 md:py-20">
      <Container>
        <div className="mx-auto max-w-5xl">
          <Breadcrumbs
            items={[{ label: 'Home', href: '/' }, { label: 'Terms of Service' }]}
            className="mb-8"
          />

          <Reveal>
            <header className="mb-12">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold tracking-wider text-accent-strong uppercase">
                  Community Agreement
                </span>
                <Badge variant="neutral">Last updated: November 2026</Badge>
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink md:text-5xl">
                Terms of Service
              </h1>
              <p className="mt-4 text-lg text-ink-muted leading-relaxed">
                Transparent, dignified standards governing community members and verified employers.
              </p>
            </header>
          </Reveal>

          <div className="grid gap-12 lg:grid-cols-12">
            {/* Desktop Sticky Table of Contents */}
            <aside className="hidden lg:col-span-4 lg:block">
              <div className="sticky top-28 space-y-3 rounded-xl border border-hairline bg-surface-1 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Contents
                </p>
                <nav aria-label="Terms sections" className="space-y-1.5">
                  {sections.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="block text-sm text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded py-1"
                    >
                      {sec.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            {/* Document Body */}
            <div className="space-y-12 text-ink leading-relaxed lg:col-span-8 max-w-prose">
              <section id="welcome" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">1. Welcome to Talora</h2>
                <p className="text-ink-muted">
                  These Terms of Service govern your access to and use of Talora Community
                  (&quot;Talora&quot;, &quot;we&quot;, &quot;us&quot;). By accessing our website,
                  registering an account, or submitting an application or inquiry, you agree to these
                  terms.
                </p>
              </section>

              <section id="curation-model" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">2. The Talora Curation Model</h2>
                <p className="text-ink-muted">
                  Talora is a curated, verified talent community. We do not operate an open,
                  unmoderated job board:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-ink-muted">
                  <li>Employers cannot self-post or syndicate unverified job listings.</li>
                  <li>All published roles undergo manual verification by the Talora team.</li>
                  <li>
                    We reserve the right to decline or unpublish any role that does not meet our
                    standards for transparency, compensation clarity, or candidate respect.
                  </li>
                </ul>
              </section>

              <section id="seeker-standards" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">3. Seeker Standards</h2>
                <p className="text-ink-muted">
                  As a seeker using Talora, you agree to:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-ink-muted">
                  <li>Provide accurate, truthful information in your profile, resume, and cover letter.</li>
                  <li>Submit applications only for roles you are genuinely interested in exploring.</li>
                  <li>Communicate respectfully with hiring teams and platform coordinators.</li>
                  <li>Maintain the confidentiality of your account credentials.</li>
                </ul>
              </section>

              <section id="employer-standards" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">4. Employer Partner Standards</h2>
                <p className="text-ink-muted">
                  Employers inquiring or partnering with Talora agree to:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-ink-muted">
                  <li>Represent real, funded, and active hiring opportunities with transparent compensation.</li>
                  <li>Comply with all applicable federal, state, and local employment and anti-discrimination laws.</li>
                  <li>Refrain from requesting unlawful candidate disclosures or uncompensated labor.</li>
                  <li>Provide timely, respectful updates to candidates who submit applications.</li>
                </ul>
              </section>

              <section id="acceptable-use" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">5. Intellectual Property & Acceptable Use</h2>
                <p className="text-ink-muted">
                  You retain ownership of the content and materials you submit. You may not scrape,
                  harvest, reverse engineer, or deploy automated bots to extract job postings or
                  candidate information from Talora.
                </p>
              </section>

              <section id="contact" className="space-y-4 border-t border-hairline pt-8 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">6. Questions & Contact</h2>
                <p className="text-ink-muted">
                  For questions regarding these terms, please contact us at{' '}
                  <a
                    href="mailto:hello@talora.community"
                    className="font-medium text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                  >
                    hello@talora.community
                  </a>{' '}
                  or through our{' '}
                  <Link
                    href="/contact"
                    className="font-medium text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                  >
                    contact page
                  </Link>
                  .
                </p>
              </section>
            </div>
          </div>
        </div>
      </Container>
    </div>
  )
}
