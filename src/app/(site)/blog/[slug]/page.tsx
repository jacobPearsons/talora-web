import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ArrowLeft, Calendar, Clock } from 'lucide-react'
import { Badge, Breadcrumbs, Card, Container } from '@/components/ui'
import { ArticleShareButtons } from '@/components/blog/ArticleShareButtons'
import { safeServerGet } from '@/lib/api/server'
import type { BlogPost } from '@/lib/api/types'

export const revalidate = 60

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await safeServerGet<BlogPost>(`/blog-posts/${slug}`)
  if (!post) {
    return { title: 'Article Not Found | Talora Community' }
  }

  return {
    title: `${post.title} | Talora Community`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      images: post.image ? [{ url: post.image }] : undefined,
    },
  }
}

function formatDate(dateInput: string | Date): string {
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return ''
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = await safeServerGet<BlogPost>(`/blog-posts/${slug}`)

  if (!post) {
    notFound()
  }

  const paragraphs = post.content
    ? post.content.split(/\n\n+/).filter((p) => p.trim().length > 0)
    : []

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: typeof post.date === 'string' ? post.date : undefined,
    author: {
      '@type': 'Person',
      name: post.author.name,
    },
    ...(post.image ? { image: post.image } : {}),
  }

  return (
    <article className="py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <Container>
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs
            items={[
              { label: 'Journal', href: '/blog' },
              { label: post.category, href: `/blog?category=${encodeURIComponent(post.category)}` },
              { label: post.title },
            ]}
            className="mb-6"
          />

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to articles
          </Link>

          <header className="mt-8">
            <div className="flex items-center gap-3">
              <Badge variant="neutral">{post.category}</Badge>
              <div className="flex items-center gap-1 text-sm text-ink-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{post.readTime} min read</span>
              </div>
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink md:text-5xl leading-tight">
              {post.title}
            </h1>

            <p className="mt-6 text-xl text-ink-muted leading-relaxed">
              {post.excerpt}
            </p>

            <div className="mt-8 flex items-center gap-4 border-y border-hairline py-4">
              {post.author.avatar ? (
                <Image
                  src={post.author.avatar}
                  alt=""
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-sm font-semibold text-ink">
                  {post.author.name[0]}
                </div>
              )}
              <div>
                <p className="font-semibold text-ink">{post.author.name}</p>
                <div className="flex items-center gap-2 text-xs text-ink-muted">
                  {post.author.role && <span>{post.author.role}</span>}
                  {post.author.role && <span>•</span>}
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    <time dateTime={typeof post.date === 'string' ? post.date : undefined}>
                      {formatDate(post.date)}
                    </time>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <ArticleShareButtons
                title={post.title}
                url={`https://talora.community/blog/${post.slug}`}
              />
            </div>
          </header>

          {post.image && (
            <div className="mt-8 relative aspect-video w-full overflow-hidden rounded-xl bg-surface-2">
              <Image
                src={post.image}
                alt={post.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 800px"
              />
            </div>
          )}

          <div className="mt-10 space-y-6 text-lg text-ink leading-relaxed">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <footer className="mt-16 border-t border-hairline pt-10">
            <Card className="flex items-start gap-5 p-6">
              {post.author.avatar ? (
                <Image
                  src={post.author.avatar}
                  alt=""
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 font-semibold text-ink shrink-0">
                  {post.author.name[0]}
                </div>
              )}
              <div>
                <h2 className="text-base font-semibold text-ink">Written by {post.author.name}</h2>
                <p className="mt-1 text-sm text-ink-muted leading-relaxed">
                  {post.author.role ?? 'Talora Editorial contributor covering modern hiring and career development.'}
                </p>
              </div>
            </Card>

            <div className="mt-6 flex justify-end">
              <ArticleShareButtons
                title={post.title}
                url={`https://talora.community/blog/${post.slug}`}
              />
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/blog"
                className="inline-flex min-h-11 items-center justify-center rounded-md border border-ink-subtle px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
              >
                Browse all articles
              </Link>
            </div>
          </footer>
        </div>
      </Container>
    </article>
  )
}
