import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { MemberProfile } from '@/features/community/types'
import { MemberCard } from '../MemberCard'

function makeMember(overrides: Partial<MemberProfile> = {}): MemberProfile {
  return {
    id: 'member-1',
    userId: 'user-1',
    user: {
      id: 'user-1',
      name: 'Elena Rostova',
      avatarUrl: null,
      headline: 'Staff Engineer',
      location: 'Lisbon',
    },
    isPublic: true,
    skills: ['TypeScript'],
    availableForMentorship: false,
    ...overrides,
  }
}

describe('MemberCard', () => {
  it('renders the avatar as decorative when the member name is visible', () => {
    const { container } = render(
      <MemberCard
        member={makeMember({
          user: {
            id: 'user-1',
            name: 'Elena Rostova',
            avatarUrl: 'https://cdn.example.com/elena.png',
            headline: 'Staff Engineer',
            location: 'Lisbon',
          },
        })}
      />,
    )

    const img = container.querySelector('img')
    expect(img).not.toBeNull()
    expect(img).toHaveAttribute('alt', '')
    expect(decodeURIComponent(img?.getAttribute('src') ?? '')).toContain(
      'https://cdn.example.com/elena.png',
    )
  })

  it('renders initials when no avatar is available', () => {
    const { container } = render(<MemberCard member={makeMember()} />)

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('E')).toBeInTheDocument()
  })

  it('renders initials when the avatar source is insecure', () => {
    const { container } = render(
      <MemberCard
        member={makeMember({
          user: {
            id: 'user-1',
            name: 'Elena Rostova',
            avatarUrl: 'http://insecure.example.com/elena.png',
            headline: 'Staff Engineer',
            location: 'Lisbon',
          },
        })}
      />,
    )

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('E')).toBeInTheDocument()
  })
})
