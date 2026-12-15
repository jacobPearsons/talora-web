import type { Metadata } from 'next'
import Link from 'next/link'
import { OpenCookieSettingsButton } from '@/components/privacy/OpenCookieSettingsButton'
import { Badge, Breadcrumbs, Container, Reveal } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Privacy Policy | Talora Community',
  description:
    'Our plain-language privacy policy explains what data we collect, why we need it, and how your information is safeguarded.',
}

const sections = [
  { id: 'commitment', title: '1. Our Commitment to Your Privacy' },
  { id: 'data-collection', title: '2. Information We Collect' },
  { id: 'usage', title: '3. How We Use Your Information' },
  { id: 'cookies', title: '4. Cookies and Local Storage' },
  { id: 'rights', title: '5. Data Retention and Your Rights' },
  { id: 'contact', title: '6. Contact Our Privacy Team' },
]

export default function PrivacyPage() {
  return (
    <div className="py-12 md:py-20">
      <Container>
        <div className="mx-auto max-w-5xl">
          <Breadcrumbs
            items={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]}
            className="mb-8"
          />

          <Reveal>
            <header className="mb-12">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold tracking-wider text-accent-strong uppercase">
                  Legal & Privacy
                </span>
                <Badge variant="neutral">Last updated: November 2026</Badge>
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink md:text-5xl">
                Privacy Policy
              </h1>
              <p className="mt-4 text-lg text-ink-muted leading-relaxed">
                Our plain-language commitment to data dignity, consent, and user control.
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
                <nav aria-label="Privacy sections" className="space-y-1.5">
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
              <section id="commitment" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">1. Our Commitment to Your Privacy</h2>
                <p className="text-ink-muted">
                  Talora is built on trust, transparency, and dignity in the hiring process. We do
                  not sell your personal data, broker candidate profiles to advertising networks,
                  or silently scrape background details. This Privacy Policy explains what
                  information we collect, why we collect it, and the controls you have over your
                  data.
                </p>
              </section>

              <section id="data-collection" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">2. Information We Collect</h2>
                <p className="text-ink-muted">
                  We only collect information necessary to deliver our curated hiring service:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-ink-muted">
                  <li>
                    <strong className="text-ink">Account information:</strong> When you register as
                    a seeker, we collect your name and email address.
                  </li>
                  <li>
                    <strong className="text-ink">Profile and job preferences:</strong> Information you
                    voluntarily provide, such as your professional headline, location, skills, salary
                    expectations, and work preferences.
                  </li>
                  <li>
                    <strong className="text-ink">Resumes and applications:</strong> Resumes (PDF format)
                    and cover letters you submit when applying to verified openings.
                  </li>
                  <li>
                    <strong className="text-ink">Employer inquiries & contact notes:</strong> Contact
                    information and hiring details submitted through our inquiry and contact forms.
                  </li>
                </ul>
              </section>

              <section id="usage" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">3. How We Use Your Information</h2>
                <p className="text-ink-muted">We use your information exclusively to:</p>
                <ul className="list-disc pl-6 space-y-2 text-ink-muted">
                  <li>Deliver applications directly to the verified employers you choose to apply to.</li>
                  <li>Send transactional notifications regarding application status or confirmed job alerts.</li>
                  <li>Verify the legitimacy and intent of employers who submit inquiries.</li>
                  <li>Protect our community from fraud, spam, and platform abuse.</li>
                </ul>
              </section>

              <section id="cookies" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">4. Cookies and Local Storage</h2>
                <p className="text-ink-muted">
                  We use strictly necessary httpOnly cookies to maintain authenticated sessions and
                  prevent unauthorized access. Access tokens are held exclusively in volatile memory
                  and are never written to browser localStorage. We do not use third-party tracking
                  cookies or advertising pixels. Optional preference, diagnostics, and alert
                  personalization settings remain disabled unless you opt in via our cookie policy
                  controls.
                </p>
                <div>
                  <OpenCookieSettingsButton
                    label="Manage cookie preferences"
                    className="rounded-lg border border-hairline bg-surface-1 px-4 text-ink no-underline hover:bg-surface-2 hover:no-underline"
                  />
                </div>
              </section>

              <section id="rights" className="space-y-4 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">5. Data Retention and Your Rights</h2>
                <p className="text-ink-muted">
                  You retain complete ownership of your personal data. At any time, you have the
                  right to:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-ink-muted">
                  <li>Access, review, or update your profile details in your seeker dashboard.</li>
                  <li>Withdraw an active application submitted through the platform.</li>
                  <li>Request permanent deletion of your account, resume, and associated records.</li>
                </ul>
              </section>

              <section id="contact" className="space-y-4 border-t border-hairline pt-8 scroll-mt-24">
                <h2 className="text-xl font-semibold text-ink">6. Contact Our Privacy Team</h2>
                <p className="text-ink-muted">
                  If you have questions about our data practices or wish to submit a data deletion
                  request, please reach out to us at{' '}
                  <a
                    href="mailto:hello@talora.community"
                    className="font-medium text-accent-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                  >
                    hello@talora.community
                  </a>{' '}
                  or visit our{' '}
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
