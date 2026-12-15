import { describe, expect, it } from 'vitest'
import {
  canManageUsers,
  canMutateContent,
  isStaff,
  isViewerOnly,
} from '../permissions'

describe('permissions', () => {
  describe('isStaff', () => {
    it('returns true for admin, editor, and viewer', () => {
      expect(isStaff('admin')).toBe(true)
      expect(isStaff('editor')).toBe(true)
      expect(isStaff('viewer')).toBe(true)
    })

    it('returns false for seeker, null, and undefined', () => {
      expect(isStaff('seeker')).toBe(false)
      expect(isStaff(null)).toBe(false)
      expect(isStaff(undefined)).toBe(false)
    })
  })

  describe('canMutateContent', () => {
    it('returns true for admin and editor', () => {
      expect(canMutateContent('admin')).toBe(true)
      expect(canMutateContent('editor')).toBe(true)
    })

    it('returns false for viewer, seeker, and non-staff', () => {
      expect(canMutateContent('viewer')).toBe(false)
      expect(canMutateContent('seeker')).toBe(false)
      expect(canMutateContent(null)).toBe(false)
    })
  })

  describe('canManageUsers', () => {
    it('returns true only for admin', () => {
      expect(canManageUsers('admin')).toBe(true)
      expect(canManageUsers('editor')).toBe(false)
      expect(canManageUsers('viewer')).toBe(false)
      expect(canManageUsers('seeker')).toBe(false)
      expect(canManageUsers(null)).toBe(false)
    })
  })

  describe('isViewerOnly', () => {
    it('returns true only for viewer', () => {
      expect(isViewerOnly('viewer')).toBe(true)
      expect(isViewerOnly('editor')).toBe(false)
      expect(isViewerOnly('admin')).toBe(false)
      expect(isViewerOnly('seeker')).toBe(false)
      expect(isViewerOnly(null)).toBe(false)
    })
  })
})
