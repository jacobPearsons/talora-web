'use client'

import { useState, type FormEvent } from 'react'
import { Alert, Button, Dialog, Input, Textarea } from '@/components/ui'
import { createAdminEmployer, updateAdminEmployer } from '@/features/admin/api'
import type { AdminEmployer, CreateEmployerInput } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'
import { useToast } from '@/lib/toast-provider'

export interface EmployerFormModalProps {
  isOpen?: boolean
  employer?: AdminEmployer | null
  onClose: () => void
  onSuccess?: (employer: AdminEmployer) => void
}

function useSafeToast() {
  try {
    return useToast()
  } catch {
    return { showToast: () => {} }
  }
}

interface FormState {
  name: string
  website: string
  contactName: string
  contactEmail: string
  contactPhone: string
  industry: string
  size: string
  location: string
  about: string
  notes: string
}

const INITIAL_FORM: FormState = {
  name: '',
  website: '',
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  industry: '',
  size: '',
  location: '',
  about: '',
  notes: '',
}

const FORM_ID = 'employer-form'

export function EmployerFormModal({
  isOpen = true,
  employer,
  onClose,
  onSuccess,
}: EmployerFormModalProps) {
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)
  const { showToast } = useSafeToast()

  const isEdit = Boolean(employer)
  const [form, setForm] = useState<FormState>(() =>
    employer
      ? {
          name: employer.name ?? '',
          website: employer.website ?? '',
          contactName: employer.contactName ?? '',
          contactEmail: employer.contactEmail ?? '',
          contactPhone: employer.contactPhone ?? '',
          industry: employer.industry ?? '',
          size: employer.size ?? '',
          location: employer.location ?? '',
          about: employer.about ?? '',
          notes: employer.verificationNotes ?? '',
        }
      : INITIAL_FORM,
  )
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [isPending, setIsPending] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const [prevEmployerId, setPrevEmployerId] = useState(employer?.id)
  if (employer?.id !== prevEmployerId) {
    setPrevEmployerId(employer?.id)
    if (employer) {
      setForm({
        name: employer.name ?? '',
        website: employer.website ?? '',
        contactName: employer.contactName ?? '',
        contactEmail: employer.contactEmail ?? '',
        contactPhone: employer.contactPhone ?? '',
        industry: employer.industry ?? '',
        size: employer.size ?? '',
        location: employer.location ?? '',
        about: employer.about ?? '',
        notes: employer.verificationNotes ?? '',
      })
    } else {
      setForm(INITIAL_FORM)
    }
    setErrors({})
    setServerError(null)
  }

  function handleChange(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  function validate(): boolean {
    const nextErrors: Partial<Record<keyof FormState, string>> = {}

    if (!form.name.trim()) {
      nextErrors.name = 'Company name is required.'
    }
    if (!form.contactName.trim()) {
      nextErrors.contactName = 'Contact name is required.'
    }
    if (!form.contactEmail.trim()) {
      nextErrors.contactEmail = 'Contact email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      nextErrors.contactEmail = 'Please provide a valid email address.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canMutate || isPending) return
    if (!validate()) return

    setIsPending(true)
    setServerError(null)

    const payload: CreateEmployerInput = {
      name: form.name.trim(),
      website: form.website.trim() || undefined,
      contactName: form.contactName.trim(),
      contactEmail: form.contactEmail.trim(),
      contactPhone: form.contactPhone.trim() || undefined,
      industry: form.industry.trim() || undefined,
      size: form.size.trim() || undefined,
      location: form.location.trim() || undefined,
      about: form.about.trim() || undefined,
      notes: form.notes.trim() || undefined,
    }

    try {
      let result: AdminEmployer
      if (isEdit && employer) {
        result = await updateAdminEmployer(employer.id, payload)
        showToast('success', `${result.name} updated successfully.`)
      } else {
        result = await createAdminEmployer(payload)
        showToast('success', `${result.name} created as new employer.`)
      }
      onSuccess?.(result)
      onClose()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save employer record'
      setServerError(message)
    } finally {
      setIsPending(false)
    }
  }

  if (!isOpen) return null

  return (
    <Dialog
      open
      onClose={onClose}
      title={isEdit ? 'Edit Employer' : 'Add Employer'}
      description={
        isEdit
          ? 'Update company profile, contact details, and CRM notes.'
          : 'Create a new employer record in the Talora CRM directory.'
      }
      size="lg"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="primary"
            disabled={!canMutate || isPending}
            aria-busy={isPending}
            loading={isPending}
          >
            {isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Employer'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {serverError && (
          <Alert variant="error" title="Submission Failed">
            {serverError}
          </Alert>
        )}

        {!canMutate && (
          <Alert variant="warning" title="Read-Only Permission">
            You are signed in as a viewer. Only Administrators and Editors can modify employer records.
          </Alert>
        )}

        <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Company Name"
              id="employer-name"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g. Acme Robotics"
              error={errors.name}
              disabled={!canMutate || isPending}
              required
            />
            <Input
              label="Website"
              id="employer-website"
              value={form.website}
              onChange={(e) => handleChange('website', e.target.value)}
              placeholder="https://example.com"
              error={errors.website}
              disabled={!canMutate || isPending}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Contact Name"
              id="employer-contact-name"
              value={form.contactName}
              onChange={(e) => handleChange('contactName', e.target.value)}
              placeholder="e.g. Jane Doe"
              error={errors.contactName}
              disabled={!canMutate || isPending}
              required
            />
            <Input
              label="Contact Email"
              id="employer-contact-email"
              type="email"
              value={form.contactEmail}
              onChange={(e) => handleChange('contactEmail', e.target.value)}
              placeholder="jane@example.com"
              error={errors.contactEmail}
              disabled={!canMutate || isPending}
              required
            />
            <Input
              label="Contact Phone"
              id="employer-contact-phone"
              type="tel"
              value={form.contactPhone}
              onChange={(e) => handleChange('contactPhone', e.target.value)}
              placeholder="+1 555-0100"
              error={errors.contactPhone}
              disabled={!canMutate || isPending}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Industry"
              id="employer-industry"
              value={form.industry}
              onChange={(e) => handleChange('industry', e.target.value)}
              placeholder="e.g. Artificial Intelligence"
              error={errors.industry}
              disabled={!canMutate || isPending}
            />
            <Input
              label="Company Size"
              id="employer-size"
              value={form.size}
              onChange={(e) => handleChange('size', e.target.value)}
              placeholder="e.g. 11-50, 51-200"
              error={errors.size}
              disabled={!canMutate || isPending}
            />
            <Input
              label="Location"
              id="employer-location"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g. San Francisco, CA / Remote"
              error={errors.location}
              disabled={!canMutate || isPending}
            />
          </div>

          <Textarea
            label="About Company"
            id="employer-about"
            value={form.about}
            onChange={(e) => handleChange('about', e.target.value)}
            placeholder="Brief description of company mission, culture, and business..."
            rows={3}
            error={errors.about}
            disabled={!canMutate || isPending}
          />

          <Textarea
            label="Internal Notes"
            id="employer-notes"
            value={form.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Private operations notes, referral source, vetting remarks..."
            rows={2}
            error={errors.notes}
            disabled={!canMutate || isPending}
          />
        </form>
      </div>
    </Dialog>
  )
}
