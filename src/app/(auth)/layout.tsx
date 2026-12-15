import type { ReactNode } from 'react'
import { BadgeCheck, Search, Users } from 'lucide-react'
import { TaloraLogo } from '@/components/brand/TaloraLogo'
import { Container } from '@/components/ui/Container'
import { ThemeToggle } from '@/components/ui/ThemeToggle'

const proofPoints = [
  {
    icon: BadgeCheck,
    title: 'Personally verified employers',
    body: 'Every company is reviewed by our team before a role goes live.',
  },
  {
    icon: Search,
    title: 'Curated, not scraped',
    body: 'No duplicate listings, no ghost jobs, no noise.',
  },
  {
    icon: Users,
    title: 'Real people, real context',
    body: 'Salary, flexibility, and team culture are stated up front.',
  },
] as const

export default function AuthLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header
        data-material
        className="sticky top-0 z-40 border-b border-hairline bg-canvas/80 backdrop-blur-xl"
      >
        <Container>
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="[&_span]:hidden sm:[&_span]:inline">
              <TaloraLogo />
            </div>
            <ThemeToggle />
          </div>
        </Container>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 items-center justify-center px-4 py-10 outline-none sm:py-16"
      >
        <Container className="grid w-full items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <section
            aria-labelledby="auth-brand-heading"
            className="hidden lg:block"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-strong">
              Talora Community
            </p>
            <h2
              id="auth-brand-heading"
              className="mt-4 max-w-md font-display text-4xl leading-[1.08] tracking-[-0.01em] text-ink xl:text-5xl"
            >
              A calmer way to find work that fits.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ink-muted">
              Talora is a curated employment community. We verify every employer, review every
              role, and keep the details honest.
            </p>
            <ul className="mt-8 space-y-4">
              {proofPoints.map((point) => {
                const Icon = point.icon
                return (
                  <li key={point.title} className="flex items-start gap-3">
                    <span className="mt-0.5 rounded-lg bg-surface-2 p-2 text-accent-strong">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ink">{point.title}</p>
                      <p className="text-sm text-ink-muted">{point.body}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <div className="w-full max-w-md justify-self-center lg:justify-self-end">
            <div className="mb-5 lg:hidden">
              <p className="text-sm text-ink-muted">
                A curated employment community with personally verified employers.
              </p>
            </div>
            {children}
          </div>
        </Container>
      </main>
      <footer className="px-4 pb-8 text-center text-xs text-ink-muted">
        A curated employment community with personally verified employers.
      </footer>
    </div>
  )
}
