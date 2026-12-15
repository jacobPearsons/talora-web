import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CreateEventModal } from '../CreateEventModal'
import { MentorshipRequestModal } from '../MentorshipRequestModal'
import { ReportContentModal } from '../ReportContentModal'
import type { MentorUser } from '@/features/community/types'

const communityApi = vi.hoisted(() => ({
  createMentorshipRequest: vi.fn(),
  createCommunityEvent: vi.fn(),
  reportForumContent: vi.fn(),
}))

vi.mock('@/features/community/api', () => communityApi)

const mentor: MentorUser = {
  id: 'mentor-1',
  name: 'Dr. Ada Lovelace',
  headline: 'Staff Engineer',
  memberProfile: {
    id: 'profile-1',
    headline: 'Staff Engineer',
    bio: null,
    skills: ['TypeScript'],
    availableForMentorship: true,
  },
}

describe('community modal accessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('MentorshipRequestModal', () => {
    it('exposes an accessible modal and focuses inside it', () => {
      render(
        <MentorshipRequestModal
          isOpen
          mentor={mentor}
          onClose={vi.fn()}
          onSuccess={vi.fn()}
        />,
      )

      const dialog = screen.getByRole('dialog', { name: /request mentorship/i })
      expect(dialog).toHaveAttribute('aria-modal', 'true')
      expect(dialog).toHaveAccessibleDescription(/connecting with dr\. ada lovelace/i)
      expect(dialog.contains(document.activeElement)).toBe(true)
    })

    it('closes on Escape and restores focus to the trigger', async () => {
      const user = userEvent.setup()

      function Harness() {
        const [open, setOpen] = useState(false)
        return (
          <>
            <button type="button" onClick={() => setOpen(true)}>
              Request mentorship
            </button>
            <MentorshipRequestModal
              isOpen={open}
              mentor={mentor}
              onClose={() => setOpen(false)}
              onSuccess={vi.fn()}
            />
          </>
        )
      }

      render(<Harness />)
      const trigger = screen.getByRole('button', { name: /request mentorship/i })
      await user.click(trigger)
      expect(screen.getByRole('dialog', { name: /request mentorship/i })).toBeInTheDocument()

      await user.keyboard('{Escape}')

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
      expect(trigger).toHaveFocus()
    })

    it('maps the goal validation error to the textarea', () => {
      render(
        <MentorshipRequestModal
          isOpen
          mentor={mentor}
          onClose={vi.fn()}
          onSuccess={vi.fn()}
        />,
      )

      const dialog = screen.getByRole('dialog', { name: /request mentorship/i })
      const form = dialog.querySelector('form')
      expect(form).not.toBeNull()
      fireEvent.submit(form as HTMLFormElement)

      const textarea = screen.getByLabelText(/what are your goals for this mentorship/i)
      const error = within(dialog).getByText(/at least 20 characters/i)

      expect(textarea).toHaveAttribute('aria-invalid', 'true')
      expect(textarea).toHaveAttribute('aria-describedby', error.id)
      expect(communityApi.createMentorshipRequest).not.toHaveBeenCalled()
    })
  })

  describe('CreateEventModal', () => {
    it('exposes an accessible modal and focuses inside it', () => {
      render(<CreateEventModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />)

      const dialog = screen.getByRole('dialog', { name: /schedule community event/i })
      expect(dialog).toHaveAttribute('aria-modal', 'true')
      expect(dialog).toHaveAccessibleDescription(/schedule a community event/i)
      expect(dialog.contains(document.activeElement)).toBe(true)
    })

    it('closes on Escape', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()
      render(<CreateEventModal isOpen onClose={onClose} onSuccess={vi.fn()} />)

      await user.keyboard('{Escape}')

      expect(onClose).toHaveBeenCalledOnce()
    })

    it('maps validation errors to the matching fields', () => {
      render(<CreateEventModal isOpen onClose={vi.fn()} onSuccess={vi.fn()} />)

      const dialog = screen.getByRole('dialog', { name: /schedule community event/i })
      const form = dialog.querySelector('form')
      expect(form).not.toBeNull()
      fireEvent.submit(form as HTMLFormElement)

      const title = screen.getByLabelText(/event title/i)
      const start = screen.getByLabelText(/start date & time/i)
      const end = screen.getByLabelText(/end date & time/i)

      expect(title).toHaveAttribute('aria-invalid', 'true')
      expect(start).toHaveAttribute('aria-invalid', 'true')
      expect(end).toHaveAttribute('aria-invalid', 'true')

      const titleError = within(dialog).getByText(/title must be at least 5 characters/i)
      const startError = within(dialog).getByText(/start date and time are required/i)
      const endError = within(dialog).getByText(/end date and time are required/i)

      expect(title).toHaveAttribute('aria-describedby', titleError.id)
      expect(start).toHaveAttribute('aria-describedby', startError.id)
      expect(end).toHaveAttribute('aria-describedby', endError.id)
      expect(communityApi.createCommunityEvent).not.toHaveBeenCalled()
    })
  })

  describe('ReportContentModal', () => {
    it('exposes an accessible name and description', () => {
      render(
        <ReportContentModal
          isOpen
          title="a forum post"
          onClose={vi.fn()}
          onSuccess={vi.fn()}
        />,
      )

      const dialog = screen.getByRole('dialog', { name: /report content/i })
      expect(dialog).toHaveAttribute('aria-modal', 'true')
      expect(dialog).toHaveAccessibleDescription(/a forum post/i)
      expect(dialog.contains(document.activeElement)).toBe(true)
      expect(screen.getByLabelText(/reason/i)).toBeInTheDocument()
    })

    it('closes on Escape', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()
      render(<ReportContentModal isOpen onClose={onClose} onSuccess={vi.fn()} />)

      await user.keyboard('{Escape}')

      expect(onClose).toHaveBeenCalledOnce()
    })
  })
})
