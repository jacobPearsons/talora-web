import { describe, expect, it } from 'vitest'
import {
  buildJobsQuery,
  hasActiveFilters,
  parseJobFilters,
} from '../api'

describe('parseJobFilters', () => {
  it('trims and keeps allowed string filters', () => {
    expect(
      parseJobFilters({
        q: '  product designer ',
        category: 'Design',
        seniority: 'Senior',
        location: 'London',
        employmentType: 'Full-time',
        remote: 'true',
        cursor: 'abc',
        limit: '12',
      }),
    ).toEqual({
      q: 'product designer',
      category: 'Design',
      seniority: 'Senior',
      location: 'London',
      employmentType: 'Full-time',
      remote: true,
      cursor: 'abc',
      limit: 12,
    })
  })

  it('drops invalid remote, limit, and oversized values', () => {
    const filters = parseJobFilters({
      remote: 'maybe',
      limit: '500',
      q: 'x'.repeat(121),
      category: ['Engineering', 'Design'],
    })

    expect(filters.remote).toBeUndefined()
    expect(filters.limit).toBeUndefined()
    expect(filters.q).toBeUndefined()
    expect(filters.category).toBe('Engineering')
  })

  it('accepts an explicit remote false and the minimum limit', () => {
    const filters = parseJobFilters({ remote: 'false', limit: '1' })
    expect(filters.remote).toBe(false)
    expect(filters.limit).toBe(1)
  })
})

describe('buildJobsQuery', () => {
  it('escapes user input with URLSearchParams', () => {
    const query = buildJobsQuery({
      q: 'design & research/ops',
      location: 'New York',
    })

    expect(query).toBe('q=design+%26+research%2Fops&location=New+York')
  })

  it('omits empty values and serializes booleans and limit', () => {
    expect(buildJobsQuery({ q: '', category: undefined, remote: false, limit: 20 })).toBe(
      'remote=false&limit=20',
    )
  })

  it('serializes all filters in a stable order', () => {
    expect(
      buildJobsQuery({
        limit: 12,
        cursor: 'cursor-1',
        remote: true,
        employmentType: 'Contract',
        location: 'Berlin',
        seniority: 'Senior',
        category: 'Engineering',
        q: 'designer',
      }),
    ).toBe(
      'q=designer&category=Engineering&seniority=Senior&location=Berlin&employmentType=Contract&remote=true&cursor=cursor-1&limit=12',
    )
  })
})

describe('hasActiveFilters', () => {
  it('detects filter and cursor state but ignores limit', () => {
    expect(hasActiveFilters({})).toBe(false)
    expect(hasActiveFilters({ limit: 20 })).toBe(false)
    expect(hasActiveFilters({ remote: false })).toBe(true)
    expect(hasActiveFilters({ cursor: 'abc' })).toBe(true)
    expect(hasActiveFilters({ q: 'designer' })).toBe(true)
  })
})
