import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PortfolioProject } from '@/features/community/types'
import { ProjectGalleryEditor } from '../ProjectGalleryEditor'

function makeProject(overrides: Partial<PortfolioProject> = {}): PortfolioProject {
  return {
    title: 'Distributed Consensus Engine',
    description: 'A fault-tolerant Raft implementation.',
    url: 'https://example.com/consensus',
    tags: ['rust', 'raft'],
    ...overrides,
  }
}

describe('ProjectGalleryEditor', () => {
  const onSave = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    onSave.mockReset()
    onSave.mockResolvedValue(undefined)
  })

  it('adds a project and persists the updated list', async () => {
    const user = userEvent.setup()
    render(<ProjectGalleryEditor initialProjects={[]} onSave={onSave} />)

    await user.type(screen.getByLabelText(/project title/i), 'Event Broker')
    await user.type(
      screen.getByLabelText(/^description$/i),
      'Low-latency message queue.',
    )
    await user.type(
      screen.getByLabelText(/live project url/i),
      'https://example.com/broker',
    )
    await user.type(screen.getByLabelText(/tags \(comma separated\)/i), 'rust, kafka')
    await user.click(
      screen.getByRole('checkbox', {
        name: /feature this project/i,
      }),
    )

    await user.click(screen.getByRole('button', { name: /add project/i }))

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave).toHaveBeenCalledWith([
      expect.objectContaining({
        title: 'Event Broker',
        description: 'Low-latency message queue.',
        url: 'https://example.com/broker',
        tags: ['rust', 'kafka'],
        featured: true,
      }),
    ])
    expect(await screen.findByText('Event Broker')).toBeInTheDocument()
  })

  it('requires a title before saving', async () => {
    const user = userEvent.setup()
    render(<ProjectGalleryEditor initialProjects={[]} onSave={onSave} />)

    await user.click(screen.getByRole('button', { name: /add project/i }))

    expect(await screen.findByText('Project title is required.')).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('rejects URLs that are not http or https', async () => {
    const user = userEvent.setup()
    render(<ProjectGalleryEditor initialProjects={[]} onSave={onSave} />)

    await user.type(screen.getByLabelText(/project title/i), 'Broker')
    await user.type(screen.getByLabelText(/live project url/i), 'ftp://example.com')
    await user.type(screen.getByLabelText(/repository url/i), 'javascript:alert(1)')

    await user.click(screen.getByRole('button', { name: /add project/i }))

    const matches = await screen.findAllByText(
      /enter a valid url starting with http:\/\/ or https:\/\//i,
    )
    expect(matches.length).toBeGreaterThanOrEqual(1)
    expect(onSave).not.toHaveBeenCalled()
  })

  it('edits an existing project in place', async () => {
    const user = userEvent.setup()
    const project = makeProject()
    render(
      <ProjectGalleryEditor initialProjects={[project]} onSave={onSave} />,
    )

    await user.click(
      screen.getByRole('button', { name: `Edit ${project.title}` }),
    )
    const titleInput = screen.getByLabelText(/project title/i)
    await user.clear(titleInput)
    await user.type(titleInput, 'Consensus Engine v2')
    await user.click(screen.getByRole('button', { name: /save project/i }))

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave).toHaveBeenCalledWith([
      expect.objectContaining({ title: 'Consensus Engine v2' }),
    ])
    expect(await screen.findByText('Consensus Engine v2')).toBeInTheDocument()
  })

  it('removes a project and persists the remaining list', async () => {
    const user = userEvent.setup()
    const first = makeProject({ title: 'First project' })
    const second = makeProject({ title: 'Second project' })
    render(
      <ProjectGalleryEditor
        initialProjects={[first, second]}
        onSave={onSave}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: `Remove ${first.title}` }),
    )

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave).toHaveBeenCalledWith([
      expect.objectContaining({ title: 'Second project' }),
    ])
    expect(screen.queryByText('First project')).not.toBeInTheDocument()
  })

  it('reorders projects with the move controls', async () => {
    const user = userEvent.setup()
    const first = makeProject({ title: 'First project' })
    const second = makeProject({ title: 'Second project' })
    render(
      <ProjectGalleryEditor
        initialProjects={[first, second]}
        onSave={onSave}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: `Move ${second.title} up` }),
    )

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave).toHaveBeenCalledWith([
      expect.objectContaining({ title: 'Second project' }),
      expect.objectContaining({ title: 'First project' }),
    ])
  })

  it('shows an error when the save fails', async () => {
    const user = userEvent.setup()
    onSave.mockRejectedValueOnce(new Error('network'))
    const project = makeProject()
    render(
      <ProjectGalleryEditor initialProjects={[project]} onSave={onSave} />,
    )

    await user.click(
      screen.getByRole('button', { name: `Remove ${project.title}` }),
    )

    expect(
      await screen.findByText('Could not save projects. Please try again.'),
    ).toBeInTheDocument()
    expect(screen.getByText(project.title)).toBeInTheDocument()
  })
})
