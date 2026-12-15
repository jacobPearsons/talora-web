import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import { BlogExplorer } from '@/components/blog/BlogExplorer'
import { Breadcrumbs, Container, EmptyState, Reveal, Section } from '@/components/ui'
import { safeServerPage } from '@/lib/api/server'
import type { BlogPost } from '@/lib/api/types'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Blog | Talora Community',
  description:
    'Field notes, research, and perspectives on thoughtful hiring, remote work, and career craftsmanship.',
}

function firstParam(val?: string | string[]): string {
  if (Array.isArray(val)) return val[0] ?? ''
  return val ?? ''
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string | string[]; category?: string | string[] }>
} = {}) {
  const [{ items: posts }, resolvedSearchParams] = await Promise.all([
    safeServerPage<BlogPost>('/blog-posts?take=50'),
    searchParams ?? Promise.resolve<{ q?: string | string[]; category?: string | string[] }>({}),
  ])

  const initialQuery = firstParam(resolvedSearchParams?.q)
  const initialCategory = firstParam(resolvedSearchParams?.category) || 'All'

  return (
    <div className="py-12 md:py-20">
      <Container>
        <Breadcrumbs
          items={[{ label: 'Home', href: '/' }, { label: 'Journal' }]}
          className="mb-8"
        />
        <header className="mx-auto max-w-3xl text-center">
          <Reveal delay={0}>
            <p className="text-sm font-semibold tracking-wider text-accent-strong uppercase">
              Perspectives
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
              Field notes & insights
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 text-lg text-ink-muted leading-relaxed">
              Thoughtful essays, industry analysis, and guides to help you navigate modern work,
              transparent hiring, and career growth.
            </p>
          </Reveal>
        </header>

        <Section className="mt-16">
          {posts.length === 0 ? (
            <div className="mx-auto max-w-lg">
              <EmptyState
                icon={BookOpen}
                title="No articles published yet"
                description="Our editorial team is crafting new perspectives on curated work and career craftsmanship. Check back soon."
                action={
                  <Link
                    href="/jobs"
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-6 py-3 text-base font-medium text-canvas transition-colors hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                  >
                    Browse curated jobs
                  </Link>
                }
              />
            </div>
          ) : (
            <BlogExplorer
              posts={posts}
              initialQuery={initialQuery}
              initialCategory={initialCategory}
            />
          )}
        </Section>
      </Container>
    </div>
  )
}
