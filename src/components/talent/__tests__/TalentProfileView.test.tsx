import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { PublicTalentProfile } from '@/features/community/types'
import { TalentProfileView } from '../TalentProfileView'

const profile: PublicTalentProfile = {
  id: 'user-1',
  username: 'maya-lin',
  name: 'Maya Lin',
  avatarUrl: null,
  headline: 'Staff Product Designer',
  bio: 'Design systems leader with a focus on accessible interfaces.',
  location: 'San Francisco, CA',
  githubUrl: 'https://github.com/maya',
  linkedinUrl: 'https://www.linkedin.com/in/maya',
  websiteUrl: null,
  skills: ['Figma', 'React'],
  projects: [
    {
      title: 'Design System',
      description: 'A cross-platform component library.',
      url: 'https://example.com/design-system',
      tags: ['react', 'tokens'],
      featured: true,
    },
    {
      title: 'Side Project',
      description: 'A small accessibility checker.',
      repoUrl: 'https://github.com/maya/a11y-check',
    },
  ],
  endorsements: [
    {
      skillName: 'Figma',
      count: 2,
      endorsers: [
        { id: 'e1', name: 'Alex Rivera' },
        { id: 'e2', name: 'Sam Chen' },
      ],
    },
  ],
}

describe('TalentProfileView', () => {
  it('renders the hero, bio, skills, endorsements, and projects', () => {
    render(<TalentProfileView profile={profile} />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Maya Lin' }),
    ).toBeInTheDocument()
    expect(screen.getByText('@maya-lin')).toBeInTheDocument()
    expect(screen.getByText('Staff Product Designer')).toBeInTheDocument()
    expect(screen.getByText('San Francisco, CA')).toBeInTheDocument()
    expect(
      screen.getByText('Design systems leader with a focus on accessible interfaces.'),
    ).toBeInTheDocument()

    expect(screen.getByText('Endorsed by Alex Rivera, Sam Chen')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('orders featured projects before other projects', () => {
    render(<TalentProfileView profile={profile} />)

    const projectHeadings = screen.getAllByRole('heading', { level: 3 })
    expect(projectHeadings.map((heading) => heading.textContent)).toEqual([
      'Design System',
      'Side Project',
    ])
  })

  it('renders external project links with safe link attributes', () => {
    render(<TalentProfileView profile={profile} />)

    const projectLink = screen.getByRole('link', { name: /view project/i })
    expect(projectLink).toHaveAttribute('href', 'https://example.com/design-system')
    expect(projectLink).toHaveAttribute('target', '_blank')
    expect(projectLink).toHaveAttribute('rel', 'noopener noreferrer')

    const repoLink = screen.getByRole('link', { name: /repository/i })
    expect(repoLink).toHaveAttribute('href', 'https://github.com/maya/a11y-check')
    expect(repoLink).toHaveAttribute('target', '_blank')
    expect(repoLink).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('only renders social links that are present', () => {
    render(<TalentProfileView profile={profile} />)

    expect(
      screen.getByRole('link', { name: 'GitHub profile' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'LinkedIn profile' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Personal website' }),
    ).not.toBeInTheDocument()
  })

  it('handles missing profile fields gracefully', () => {
    render(
      <TalentProfileView
        profile={{
          id: 'user-2',
          username: 'alex-doe',
          name: 'Alex Doe',
          avatarUrl: null,
          headline: null,
          bio: null,
          location: null,
          githubUrl: null,
          linkedinUrl: null,
          websiteUrl: null,
          skills: [],
          projects: [],
          endorsements: [],
        }}
      />,
    )

    expect(screen.getByText('AD')).toBeInTheDocument()
    expect(screen.getByText('This member has not added a bio yet.')).toBeInTheDocument()
    expect(screen.getByText('No skills listed yet.')).toBeInTheDocument()
    expect(screen.getByText('No projects added yet.')).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'GitHub profile' }),
    ).not.toBeInTheDocument()
  })

  it('offers calls to action back to jobs and community', () => {
    render(<TalentProfileView profile={profile} />)

    expect(screen.getByRole('link', { name: 'Browse jobs' })).toHaveAttribute(
      'href',
      '/jobs',
    )
    expect(
      screen.getByRole('link', { name: 'Explore the community' }),
    ).toHaveAttribute('href', '/community/members')
  })
})
