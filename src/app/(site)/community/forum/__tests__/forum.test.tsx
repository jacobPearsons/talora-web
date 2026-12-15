import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ForumOverviewPage from '../page'
import ThreadDetailPage from '../thread/[slug]/page'
import AdminCommunityModerationPage from '@/app/admin/community/moderation/page'
import * as communityApi from '@/features/community/api'
import * as authProvider from '@/lib/auth-provider'
import type { ForumReport, ForumThread } from '@/features/community/types'

vi.mock('@/features/community/api', () => ({
  fetchForumThreads: vi.fn(),
  fetchForumThreadBySlug: vi.fn(),
  createForumThread: vi.fn(),
  createForumPost: vi.fn(),
  reportForumContent: vi.fn(),
  fetchAdminCommunityReports: vi.fn(),
  resolveAdminCommunityReport: vi.fn(),
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: vi.fn(),
}))

let mockSearchParams = new URLSearchParams()
const mockReplace = vi.fn()

vi.mock('next/navigation', () => ({
  useParams: () => ({ slug: 'scaling-postgres-pools' }),
  usePathname: () => '/community/forum',
  useRouter: () => ({ push: vi.fn(), replace: mockReplace, refresh: vi.fn() }),
  useSearchParams: () => mockSearchParams,
}))

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockThreads: ForumThread[] = [
  {
    id: 'thread-1',
    slug: 'scaling-postgres-pools',
    title: 'Scaling Postgres Pools with PgBouncer',
    content: 'We noticed connection churn when running 40 Kubernetes replicas. Here is how we configured transaction pooling.',
    category: 'TECH_ARCHITECTURE',
    pinned: true,
    locked: false,
    authorId: 'user-1',
    author: {
      id: 'user-1',
      name: 'Elena Rostova',
      headline: 'Distributed Systems Architect',
    },
    posts: [
      {
        id: 'post-1',
        threadId: 'thread-1',
        authorId: 'user-2',
        author: {
          id: 'user-2',
          name: 'Marcus Chen',
        },
        content: 'Great writeup! Did you encounter issues with prepared statements?',
        createdAt: '2026-02-01T12:00:00Z',
        updatedAt: '2026-02-01T12:00:00Z',
      },
    ],
    _count: { posts: 1 },
    createdAt: '2026-02-01T10:00:00Z',
    updatedAt: '2026-02-01T10:00:00Z',
  },
  {
    id: 'thread-2',
    slug: 'interview-prep-system-design',
    title: 'System Design Interview Strategies for Staff Level',
    content: 'Key frameworks for pacing yourself during 45-minute whiteboarding interviews.',
    category: 'INTERVIEW_PREP',
    pinned: false,
    locked: false,
    authorId: 'user-3',
    author: {
      id: 'user-3',
      name: 'Sarah Connor',
    },
    posts: [],
    _count: { posts: 0 },
    createdAt: '2026-02-02T10:00:00Z',
    updatedAt: '2026-02-02T10:00:00Z',
  },
]

const mockReports: ForumReport[] = [
  {
    id: 'rep-1',
    threadId: 'thread-1',
    thread: mockThreads[0],
    postId: null,
    reporterId: 'user-4',
    reporter: { id: 'user-4', name: 'John Seeker' },
    reason: 'Spam or self-promotion: excessive links',
    resolved: false,
    createdAt: '2026-02-03T10:00:00Z',
  },
]

describe('Community Forum Overview', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSearchParams = new URLSearchParams()
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: { id: 'user-1', email: 'seeker@talora.local', role: 'seeker', name: 'Elena Rostova' },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(communityApi.fetchForumThreads).mockResolvedValue(mockThreads)
  })

  it('renders forum threads list with categories and reply counts', async () => {
    renderWithClient(<ForumOverviewPage />)

    await waitFor(() => {
      expect(screen.getByText('Scaling Postgres Pools with PgBouncer')).toBeInTheDocument()
      expect(
        screen.getByText('System Design Interview Strategies for Staff Level'),
      ).toBeInTheDocument()
    })

    expect(screen.getByText('Pinned')).toBeInTheDocument()
    expect(screen.getAllByText('Tech Architecture').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('1 reply')).toBeInTheDocument()
    expect(screen.getByText('0 replies')).toBeInTheDocument()
  })

  it('filters discussions by category button', async () => {
    renderWithClient(<ForumOverviewPage />)

    await waitFor(() => {
      expect(screen.getByText('Scaling Postgres Pools with PgBouncer')).toBeInTheDocument()
    })

    const interviewFilter = screen.getByRole('button', { name: /interview prep/i })
    fireEvent.click(interviewFilter)
    expect(interviewFilter).toHaveAttribute('aria-pressed', 'true')

    expect(screen.queryByText('Scaling Postgres Pools with PgBouncer')).not.toBeInTheDocument()
    expect(
      screen.getByText('System Design Interview Strategies for Staff Level'),
    ).toBeInTheDocument()
  })

  it('initializes category filter from URL search params and updates URL on filter change', async () => {
    mockSearchParams = new URLSearchParams('category=INTERVIEW_PREP')
    renderWithClient(<ForumOverviewPage />)

    await waitFor(() => {
      expect(
        screen.getByText('System Design Interview Strategies for Staff Level'),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText('Scaling Postgres Pools with PgBouncer')).not.toBeInTheDocument()

    // Click General filter
    const generalFilter = screen.getByRole('button', { name: /^general$/i })
    fireEvent.click(generalFilter)

    expect(mockReplace).toHaveBeenCalledWith(expect.stringContaining('category=GENERAL'), { scroll: false })
  })

  it('sorts discussions by activity and reply count', async () => {
    renderWithClient(<ForumOverviewPage />)

    await waitFor(() => {
      expect(screen.getByText('Scaling Postgres Pools with PgBouncer')).toBeInTheDocument()
    })

    const sortSelect = screen.getByRole('combobox', { name: /sort discussions/i })
    expect(sortSelect).toBeInTheDocument()

    // Sort by Most Replies
    fireEvent.change(sortSelect, { target: { value: 'replies' } })

    const headings = screen.getAllByRole('heading', { level: 2 })
    expect(headings[0]).toHaveTextContent('Scaling Postgres Pools with PgBouncer')
  })

  it('filters discussions by search keyword', async () => {
    renderWithClient(<ForumOverviewPage />)

    await waitFor(() => {
      expect(screen.getByText('Scaling Postgres Pools with PgBouncer')).toBeInTheDocument()
    })

    const searchInput = screen.getByRole('searchbox', { name: /search discussions/i })
    fireEvent.change(searchInput, { target: { value: 'Postgres' } })

    expect(screen.getByText('Scaling Postgres Pools with PgBouncer')).toBeInTheDocument()
    expect(
      screen.queryByText('System Design Interview Strategies for Staff Level'),
    ).not.toBeInTheDocument()
  })

  it('opens thread modal and calls createForumThread on submit', async () => {
    vi.mocked(communityApi.createForumThread).mockResolvedValue(mockThreads[0])

    renderWithClient(<ForumOverviewPage />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /start discussion/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /start discussion/i }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/title/i), {
      target: { value: 'Designing Event-Driven Microservices' },
    })
    fireEvent.change(screen.getByLabelText(/content/i), {
      target: { value: 'Here is a comprehensive overview of event-sourcing patterns in distributed setups.' },
    })

    const submitBtn = screen.getByRole('button', { name: /publish thread/i })
    fireEvent.click(submitBtn)

    await waitFor(() => {
      expect(communityApi.createForumThread).toHaveBeenCalledWith({
        title: 'Designing Event-Driven Microservices',
        category: 'GENERAL',
        content: 'Here is a comprehensive overview of event-sourcing patterns in distributed setups.',
      })
    })
  })

  it('renders a clear search button when typing and clears the search input', async () => {
    renderWithClient(<ForumOverviewPage />)

    await waitFor(() => {
      expect(screen.getByText('Scaling Postgres Pools with PgBouncer')).toBeInTheDocument()
    })

    const searchInput = screen.getByRole('searchbox', { name: /search discussions/i })
    fireEvent.change(searchInput, { target: { value: 'Staff' } })

    expect(screen.queryByText('Scaling Postgres Pools with PgBouncer')).not.toBeInTheDocument()
    const clearBtn = screen.getByRole('button', { name: /clear search/i })
    fireEvent.click(clearBtn)

    expect(searchInput).toHaveValue('')
    expect(screen.getByText('Scaling Postgres Pools with PgBouncer')).toBeInTheDocument()
  })
})

describe('Community Thread Detail Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSearchParams = new URLSearchParams()
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: { id: 'user-1', email: 'seeker@talora.local', role: 'seeker', name: 'Elena Rostova' },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(communityApi.fetchForumThreadBySlug).mockResolvedValue(mockThreads[0])
    vi.mocked(communityApi.createForumPost).mockResolvedValue(mockThreads[0].posts![0])
    vi.mocked(communityApi.reportForumContent).mockResolvedValue(mockReports[0])
  })

  it('renders original thread content and replies', async () => {
    renderWithClient(<ThreadDetailPage />)

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: 'Scaling Postgres Pools with PgBouncer' }),
      ).toBeInTheDocument()
    })

    expect(
      screen.getByText(/We noticed connection churn when running 40 Kubernetes replicas/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/Did you encounter issues with prepared statements/i)).toBeInTheDocument()
  })

  it('renders breadcrumbs navigation and appends quoted text to reply box when quote button is clicked', async () => {
    renderWithClient(<ThreadDetailPage />)

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: 'Scaling Postgres Pools with PgBouncer' }),
      ).toBeInTheDocument()
    })

    expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument()

    const quoteBtn = screen.getByRole('button', { name: /quote reply by Marcus Chen/i })
    fireEvent.click(quoteBtn)

    const replyBox = screen.getByLabelText(/leave a reply/i) as HTMLTextAreaElement
    expect(replyBox.value).toContain('> **Marcus Chen**:\n> Great writeup! Did you encounter issues with prepared statements?')
  })

  it('submits a new reply to the thread', async () => {
    renderWithClient(<ThreadDetailPage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/contribute your insight/i)).toBeInTheDocument()
    })

    const replyBox = screen.getByPlaceholderText(/contribute your insight/i)
    fireEvent.change(replyBox, { target: { value: 'Yes, session pooling requires deallocating prepared statements.' } })

    const postBtn = screen.getByRole('button', { name: /post reply/i })
    fireEvent.click(postBtn)

    await waitFor(() => {
      expect(communityApi.createForumPost).toHaveBeenCalledWith('thread-1', {
        content: 'Yes, session pooling requires deallocating prepared statements.',
      })
    })
  })

  it('opens report modal and reports thread content', async () => {
    renderWithClient(<ThreadDetailPage />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^report$/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /^report$/i }))

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/report content/i)).toBeInTheDocument()

    const submitReportBtn = screen.getByRole('button', { name: /submit report/i })
    fireEvent.click(submitReportBtn)

    await waitFor(() => {
      expect(communityApi.reportForumContent).toHaveBeenCalledWith({
        threadId: 'thread-1',
        postId: undefined,
        reason: 'Spam or self-promotion',
      })
    })
  })
})

describe('Admin Community Moderation Queue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSearchParams = new URLSearchParams()
    vi.mocked(authProvider.useAuth).mockReturnValue({
      user: { id: 'admin-1', email: 'admin@talora.local', role: 'admin', name: 'Admin Staff' },
      loading: false,
      refresh: vi.fn(),
      setSession: vi.fn(),
      logout: vi.fn(),
    })
    vi.mocked(communityApi.fetchAdminCommunityReports).mockResolvedValue(mockReports)
    vi.mocked(communityApi.resolveAdminCommunityReport).mockResolvedValue({
      ...mockReports[0],
      resolved: true,
    })
  })

  it('renders unresolved moderation reports and resolves with action', async () => {
    renderWithClient(<AdminCommunityModerationPage />)

    await waitFor(() => {
      expect(screen.getByText(/Community Moderation/i)).toBeInTheDocument()
      expect(screen.getByText('Needs Review')).toBeInTheDocument()
    })

    expect(screen.getByText(/Spam or self-promotion/i)).toBeInTheDocument()

    const dismissBtn = screen.getByRole('button', { name: /dismiss report/i })
    fireEvent.click(dismissBtn)

    await waitFor(() => {
      expect(communityApi.resolveAdminCommunityReport).toHaveBeenCalledWith('rep-1', {
        action: 'dismiss',
      })
    })
  })
})
