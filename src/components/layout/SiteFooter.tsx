import Link from 'next/link'
import { TaloraLogo } from '@/components/brand/TaloraLogo'
import { OpenCookieSettingsButton } from '@/components/privacy/OpenCookieSettingsButton'
import { Container } from '@/components/ui/Container'

const footerGroups = [
  {
    label: 'Jobs',
    links: [
      { href: '/jobs', label: 'All jobs' },
      { href: '/dashboard/saved-jobs', label: 'Saved jobs' },
    ],
  },
  {
    label: 'Resources',
    links: [
      { href: '/blog', label: 'Blog' },
      { href: '/contact', label: 'Contact' },
      { href: '/privacy', label: 'Privacy' },
    ],
  },
  {
    label: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/employers', label: 'For Employers' },
      { href: '/employers/contact', label: 'Employer inquiry' },
    ],
  },
] as const

const linkClasses =
  'inline-flex min-h-11 items-center rounded-sm text-sm text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface-1'

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-hairline bg-surface-1">
      <Container>
        <div className="grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-8">
          <div>
            <TaloraLogo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">
              Every employer is personally verified by the Talora team.
            </p>
          </div>

          {footerGroups.map((group) => (
            <nav key={group.label} aria-label={group.label}>
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
                {group.label}
              </h2>
              <ul className="mt-3 space-y-1">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClasses}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline py-6">
          <p className="text-xs text-ink-muted">
            © {year} Talora Community. All rights reserved.
          </p>
          <OpenCookieSettingsButton />
        </div>
      </Container>
    </footer>
  )
}
