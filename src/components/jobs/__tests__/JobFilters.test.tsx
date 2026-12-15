import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { JobFacets } from '@/lib/api/types'
import { JobFilters } from '../JobFilters'

const { mockReplace, mockPathname } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
  mockPathname: { current: '/jobs' },
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => mockPathname.current,
}))

const facets: JobFacets = {
  categories: [
    { category: 'Design', _count: { _all: 4 } },
    { category: 'Engineering', _count: { _all: 7 } },
  ],
  seniorities: [
    { seniority: 'Mid', _count: { _all: 5 } },
    { seniority: 'Senior', _count: { _all: 6 } },
  ],
  employmentTypes: [
    { employmentType: 'Full-time', _count: { _all: 9 } },
    { employmentType: 'Contract', _count: { _all: 2 } },
  ],
}

beforeEach(() => {
  mockReplace.mockReset()
  mockPathname.current = '/jobs'
})

afterEach(() => {
  vi.useRealTimers()
})

describe('JobFilters', () => {
  it('navigates immediately on a category change and clears the cursor', () => {
    render(
      <JobFilters
        filters={{ category: 'Engineering', cursor: 'cursor-1' }}
        facets={facets}
      />,
    )

    fireEvent.change(screen.getByLabelText(/category/i), {
      target: { value: 'Design' },
    })

    expect(mockReplace).toHaveBeenCalledWith('/jobs?category=Design', {
      scroll: false,
    })
  })

  it('navigates immediately for seniority, employment type, and remote', () => {
    render(<JobFilters filters={{}} facets={facets} />)

    fireEvent.change(screen.getByLabelText(/seniority/i), {
      target: { value: 'Senior' },
    })
    expect(mockReplace).toHaveBeenLastCalledWith('/jobs?seniority=Senior', {
      scroll: false,
    })

    fireEvent.change(screen.getByLabelText(/employment type/i), {
      target: { value: 'Contract' },
    })
    expect(mockReplace).toHaveBeenLastCalledWith('/jobs?employmentType=Contract', {
      scroll: false,
    })

    fireEvent.click(screen.getByLabelText(/remote only/i))
    expect(mockReplace).toHaveBeenLastCalledWith('/jobs?remote=true', {
      scroll: false,
    })
  })

  it('clears every filter and resets the search field', () => {
    render(
      <JobFilters
        filters={{ q: 'designer', category: 'Design', remote: true, cursor: 'cursor-1' }}
        facets={facets}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }))

    expect(mockReplace).toHaveBeenCalledWith('/jobs', { scroll: false })
    expect(screen.getByLabelText(/search jobs/i)).toHaveValue('')
    expect(screen.getByLabelText(/location/i)).toHaveValue('')
  })

  it('debounces search by 250ms and does not navigate on mount', () => {
    vi.useFakeTimers()
    render(<JobFilters filters={{}} facets={facets} />)

    const search = screen.getByLabelText(/search jobs/i)
    expect(mockReplace).not.toHaveBeenCalled()

    fireEvent.change(search, { target: { value: '  designer  ' } })
    expect(mockReplace).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(249)
    })
    expect(mockReplace).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(mockReplace).toHaveBeenCalledWith('/jobs?q=designer', { scroll: false })
  })

  it('debounces location changes separately', () => {
    vi.useFakeTimers()
    render(<JobFilters filters={{}} facets={facets} />)

    fireEvent.change(screen.getByLabelText(/location/i), {
      target: { value: 'Berlin' },
    })

    act(() => {
      vi.advanceTimersByTime(250)
    })

    expect(mockReplace).toHaveBeenCalledWith('/jobs?location=Berlin', {
      scroll: false,
    })
  })

  it('renders active filter chips with individual removal buttons', () => {
    render(
      <JobFilters
        filters={{ category: 'Engineering', remote: true }}
        facets={facets}
      />,
    )

    const removeCategoryBtn = screen.getByRole('button', {
      name: /clear engineering filter/i,
    })
    expect(removeCategoryBtn).toBeInTheDocument()

    fireEvent.click(removeCategoryBtn)
    expect(mockReplace).toHaveBeenCalledWith('/jobs?remote=true', {
      scroll: false,
    })
  })
})
