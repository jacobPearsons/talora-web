import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { BlogPost } from '@/lib/api/types'
import BlogPage from '../page'
import BlogPostPage from '../[slug]/page'

const serverApi = vi.hoisted(() => ({
  safeServerPage: vi.fn(),
  safeServerGet: vi.fn(),
}))

const mockReplace = vi.fn()
let currentSearchParams = ''

vi.mock('@/lib/api/server', () => ({
  safeServerPage: serverApi.safeServerPage,
  safeServerGet: serverApi.safeServerGet,
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/blog',
  useSearchParams: () => new URLSearchParams(currentSearchParams),
}))

const mockPost: BlogPost = {
  id: 'post-1',
  slug: 'crafting-meaningful-work',
  title: 'Crafting Meaningful Work in a Noisy Market',
  excerpt: 'A perspective on navigating modern tech careers with agency and discernment.',
  content: 'First paragraph of thoughtful analysis.\n\nSecond paragraph exploring practical takeaways.',
  image: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d',
  category: 'Career Perspectives',
  author: {
    name: 'Siddharth Rao',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
    role: 'Editorial Director',
  },
  date: '2026-10-15T00:00:00.000Z',
  readTime: 5,
  featured: true,
  createdAt: '2026-10-15T00:00:00.000Z',
  updatedAt: '2026-10-15T00:00:00.000Z',
}

const mockPost2: BlogPost = {
  id: 'post-2',
  slug: 'postgres-patterns',
  title: 'PostgreSQL Patterns for Calm Backends',
  excerpt: 'Why boring relational modeling and indexed queries outlast hype.',
  content: 'Deep dive into partial indexes and advisory locks.',
  image: null,
  category: 'Systems Craft',
  author: {
    name: 'Amina Idris',
    avatar: null,
    role: 'Principal Architect',
  },
  date: '2026-10-20T00:00:00.000Z',
  readTime: 7,
  featured: false,
  createdAt: '2026-10-20T00:00:00.000Z',
  updatedAt: '2026-10-20T00:00:00.000Z',
}

describe('BlogPage (index)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    currentSearchParams = ''
  })

  it('renders a guidance empty state when no articles are published', async () => {
    serverApi.safeServerPage.mockResolvedValue({ items: [], pagination: { total: 0, cursor: null } })
    const ui = await BlogPage()
    render(ui)

    expect(
      screen.getByRole('heading', { name: /no articles published yet/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/our editorial team is crafting new perspectives/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /browse curated jobs/i })).toHaveAttribute(
      'href',
      '/jobs',
    )
  })

  it('renders article cards when articles are returned by the API', async () => {
    serverApi.safeServerPage.mockResolvedValue({
      items: [mockPost],
      pagination: { total: 1, cursor: null },
    })
    const ui = await BlogPage()
    render(ui)

    expect(
      screen.getByRole('heading', { name: 'Crafting Meaningful Work in a Noisy Market' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Career Perspectives').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(/5 min read/i)).toBeInTheDocument()
    expect(screen.getByText('Siddharth Rao')).toBeInTheDocument()
  })

  it('filters articles by search query, category pill, and resets with Clear search', async () => {
    serverApi.safeServerPage.mockResolvedValue({
      items: [mockPost, mockPost2],
      pagination: { total: 2, cursor: null },
    })
    const ui = await BlogPage()
    render(ui)

    const searchInput = screen.getByRole('searchbox', { name: /search blog posts/i })
    fireEvent.change(searchInput, { target: { value: 'PostgreSQL' } })

    expect(
      screen.getByRole('heading', { name: 'PostgreSQL Patterns for Calm Backends' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Crafting Meaningful Work in a Noisy Market' }),
    ).not.toBeInTheDocument()
    expect(screen.getByText(/1 article shown/i)).toBeInTheDocument()

    const clearBtn = screen.getByRole('button', { name: /clear search/i })
    fireEvent.click(clearBtn)

    expect(
      screen.getByRole('heading', { name: 'Crafting Meaningful Work in a Noisy Market' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/2 articles shown/i)).toBeInTheDocument()

    const categoryBtn = screen.getByRole('button', { name: 'Systems Craft' })
    fireEvent.click(categoryBtn)
    expect(categoryBtn).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.queryByRole('heading', { name: 'Crafting Meaningful Work in a Noisy Market' }),
    ).not.toBeInTheDocument()

    fireEvent.change(searchInput, { target: { value: 'nonexistenttopic' } })
    expect(screen.getByRole('heading', { name: /no matching articles/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }))
    expect(screen.getByText(/2 articles shown/i)).toBeInTheDocument()
  })
})

describe('BlogPostPage (detail)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders article content and author details for a published slug', async () => {
    serverApi.safeServerGet.mockResolvedValue(mockPost)
    const ui = await BlogPostPage({ params: Promise.resolve({ slug: 'crafting-meaningful-work' }) })
    render(ui)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Crafting Meaningful Work in a Noisy Market' }),
    ).toBeInTheDocument()
    expect(screen.getByText('First paragraph of thoughtful analysis.')).toBeInTheDocument()
    expect(screen.getByText('Second paragraph exploring practical takeaways.')).toBeInTheDocument()
    expect(screen.getAllByText('Editorial Director').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('link', { name: /back to articles/i })).toHaveAttribute(
      'href',
      '/blog',
    )
  })
})
