import { TaloraLogo } from '@/components/brand/TaloraLogo'
import { ButtonLink, Container } from '@/components/ui'

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex min-h-screen items-center bg-canvas outline-none"
    >
      <Container>
        <div className="mx-auto max-w-xl py-24 text-center">
          <div className="flex justify-center">
            <TaloraLogo />
          </div>
          <p className="mt-10 font-mono text-xs uppercase tracking-[0.2em] text-accent-strong">
            404
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-ink md:text-5xl">
            This page has moved on.
          </h1>
          <p className="mt-4 text-lg text-ink-muted">
            The page you were looking for is not here. Browse the curated board or head
            back home.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/jobs">Browse jobs</ButtonLink>
            <ButtonLink href="/" variant="secondary">
              Back home
            </ButtonLink>
          </div>
        </div>
      </Container>
    </main>
  )
}
