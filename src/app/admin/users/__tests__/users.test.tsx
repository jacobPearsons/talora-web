import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AdminUsersPage from '../page'
import type { AdminUser } from '@/features/admin/types'

const authState = vi.hoisted(() => ({
  user: {
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@talora.local',
    role: 'admin' as string,
  },
  loading: false,
}))

vi.mock('@/lib/auth-provider', () => ({
  useAuth: () => authState,
}))

const adminApi = vi.hoisted(() => ({
  fetchAdminUsers: vi.fn(),
  updateAdminUserRole: vi.fn(),
}))

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>()
  return { ...actual, ...adminApi }
})

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

const mockUsers: AdminUser[] = [
  {
    id: 'user-1',
    name: 'Alice Admin',
    email: 'alice@talora.local',
    role: 'ADMIN',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-2',
    name: 'Edith Editor',
    email: 'edith@talora.local',
    role: 'EDITOR',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-3',
    name: 'Sam Seeker',
    email: 'sam@example.com',
    role: 'SEEKER',
    createdAt: new Date().toISOString(),
  },
]

describe('Admin User Management & Role Modal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authState.user = {
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@talora.local',
      role: 'admin',
    }
    adminApi.fetchAdminUsers.mockResolvedValue(mockUsers)
    adminApi.updateAdminUserRole.mockResolvedValue({
      ...mockUsers[2],
      role: 'EDITOR',
    })
  })

  it('renders user management table with role chips and members', async () => {
    renderWithClient(<AdminUsersPage />)

    expect(await screen.findByText('Alice Admin')).toBeInTheDocument()
    expect(screen.getByText('Edith Editor')).toBeInTheDocument()
    expect(screen.getByText('Sam Seeker')).toBeInTheDocument()
    expect(screen.getByText('Administrator')).toBeInTheDocument()
    expect(screen.getByText('Editor')).toBeInTheDocument()
    expect(screen.getByText('Seeker')).toBeInTheDocument()
  })

  it('filters users using search input', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminUsersPage />)

    expect(await screen.findByText('Alice Admin')).toBeInTheDocument()

    const searchInput = screen.getByLabelText(/search users/i)
    await user.type(searchInput, 'Sam')

    expect(screen.getByText('Sam Seeker')).toBeInTheDocument()
    expect(screen.queryByText('Alice Admin')).not.toBeInTheDocument()
  })

  it('opens role change modal and updates role to EDITOR', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithClient(<AdminUsersPage />)

    expect(await screen.findByText('Sam Seeker')).toBeInTheDocument()

    const changeRoleBtns = screen.getAllByRole('button', { name: /change role/i })
    // Click change role for Sam Seeker (3rd button)
    await user.click(changeRoleBtns[2])

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toBeInTheDocument()

    // Select Editor role radio button
    const editorRadio = screen.getByRole('radio', { name: /editor/i })
    await user.click(editorRadio)

    const saveRoleBtn = screen.getByRole('button', { name: /save role/i })
    await user.click(saveRoleBtn)

    await waitFor(() => {
      expect(adminApi.updateAdminUserRole).toHaveBeenCalledWith('user-3', 'EDITOR')
    })
  })

  it('hides change role actions for non-admin staff (Editor/Viewer)', async () => {
    authState.user = {
      id: 'editor-1',
      name: 'Edith Editor',
      email: 'edith@talora.local',
      role: 'editor',
    }

    renderWithClient(<AdminUsersPage />)

    expect(await screen.findByText('Alice Admin')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /change role/i })).not.toBeInTheDocument()
    expect(screen.getByText(/role changes require administrator role/i)).toBeInTheDocument()
  })
})
