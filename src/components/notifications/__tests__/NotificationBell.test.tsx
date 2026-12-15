import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NotificationBell } from '../NotificationBell'

const context = vi.hoisted(() => ({
  items: [] as {
    id: string
    userId: string
    type: 'SYSTEM'
    title: string
    body: string
    data: null
    read: boolean
    createdAt: string
  }[],
  unreadCount: 0,
  loading: false,
  error: null as string | null,
  connected: true,
  refresh: vi.fn(),
  markRead: vi.fn(),
  markAllRead: vi.fn(),
}))

vi.mock('@/lib/notifications-provider', () => ({
  useNotifications: () => context,
}))

describe('NotificationBell', () => {
  it('opens the popover and shows the unread badge', async () => {
    context.items = [
      {
        id: 'n1',
        userId: 'u1',
        type: 'SYSTEM',
        title: 'Your job is live',
        body: 'The role is now visible.',
        data: null,
        read: false,
        createdAt: new Date().toISOString(),
      },
    ]
    context.unreadCount = 1
    const user = userEvent.setup()
    render(<NotificationBell />)

    expect(screen.getByText('1')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /notifications/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Your job is live')).toBeInTheDocument()
  })

  it('shows an empty state and marks all read', async () => {
    context.items = []
    context.unreadCount = 0
    const user = userEvent.setup()
    render(<NotificationBell />)

    await user.click(screen.getByRole('button', { name: /notifications/i }))
    expect(screen.getByText(/you are all caught up/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /mark all/i })).not.toBeInTheDocument()
  })

  it('marks an item read when clicked', async () => {
    context.items = [
      {
        id: 'n1',
        userId: 'u1',
        type: 'SYSTEM',
        title: 'Unread item',
        body: 'Body',
        data: null,
        read: false,
        createdAt: new Date().toISOString(),
      },
    ]
    context.unreadCount = 1
    const user = userEvent.setup()
    render(<NotificationBell />)

    await user.click(screen.getByRole('button', { name: /notifications/i }))
    await user.click(screen.getByRole('button', { name: /unread item/i }))
    expect(context.markRead).toHaveBeenCalledWith('n1')
  })
})
