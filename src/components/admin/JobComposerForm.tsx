'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Check, Eye, FileText, Loader2, Sparkles } from 'lucide-react'
import { Alert, Button, Card, Input, Textarea } from '@/components/ui'
import { JobComposerPreview } from './JobComposerPreview'
import {
  createAdminJob,
  fetchAdminEmployers,
  publishAdminJob,
  updateAdminJob,
  type CreateJobInput,
} from '@/features/admin/api'
import type { AdminJob } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'

interface JobComposerFormProps {
  initialData?: AdminJob | null
  preselectedEmployerId?: string
  onSuccess?: (job: AdminJob) => void
}

interface FormState {
  employerId: string
  title: string
  category: string
  seniority: string
  employmentType: string
  location: string
  remote: boolean
  salaryMin: string
  salaryMax: string
  currency: string
  description: string
  requirements: string
  responsibilities: string
  tags: string
  featured: boolean
  curationNotes: string
}

const CATEGORIES = [
  'Software Engineering',
  'Product & Design',
  'Data & AI',
  'Operations & Leadership',
  'Marketing & Growth',
  'Healthcare & Science',
]

const SENIORITIES = [
  'Entry-Level',
  'Mid-Level',
  'Senior',
  'Lead',
  'Staff / Principal',
  'Executive',
]

const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Fractional',
]

export function JobComposerForm({
  initialData,
  preselectedEmployerId,
  onSuccess,
}: JobComposerFormProps) {
  const router = useRouter()
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)

  const isEdit = Boolean(initialData)

  const { data: employers = [] } = useQuery({
    queryKey: ['admin', 'employers'],
    queryFn: () => fetchAdminEmployers({ limit: 100 }),
  })

  const [form, setForm] = useState<FormState>({
    employerId: initialData?.employerId ?? preselectedEmployerId ?? '',
    title: initialData?.title ?? '',
    category: initialData?.category ?? 'Software Engineering',
    seniority: initialData?.seniority ?? 'Senior',
    employmentType: initialData?.employmentType ?? 'Full-time',
    location: initialData?.location ?? '',
    remote: initialData?.remote ?? false,
    salaryMin: initialData?.salaryMin ? String(initialData.salaryMin) : '',
    salaryMax: initialData?.salaryMax ? String(initialData.salaryMax) : '',
    currency: initialData?.currency ?? 'USD',
    description: initialData?.description ?? '',
    requirements: initialData?.requirements ? initialData.requirements.join('\n') : '',
    responsibilities: initialData?.responsibilities
      ? initialData.responsibilities.join('\n')
      : '',
    tags: initialData?.tags ? initialData.tags.join(', ') : '',
    featured: initialData?.featured ?? false,
    curationNotes: initialData?.curationNotes ?? '',
  })

  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const [actionType, setActionType] = useState<'draft' | 'publish'>('draft')
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit')

  const selectedEmployer = employers.find((emp) => emp.id === form.employerId)

  function insertMarkdown(syntax: 'bold' | 'list' | 'code') {
    const current = form.description
    let addition = ''
    if (syntax === 'bold') addition = '**bold text**'
    else if (syntax === 'list') addition = '\n- Item'
    else if (syntax === 'code') addition = '\n```\ncode block\n```\n'
    updateField('description', current ? `${current}${addition}` : addition)
  }

  const [syncedEmployerId, setSyncedEmployerId] = useState(preselectedEmployerId)
  if (!form.employerId && preselectedEmployerId && preselectedEmployerId !== syncedEmployerId) {
    setSyncedEmployerId(preselectedEmployerId)
    setForm((prev) => ({ ...prev, employerId: preselectedEmployerId }))
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  function validate(): boolean {
    const nextErrors: Partial<Record<keyof FormState, string>> = {}

    if (!form.employerId) {
      nextErrors.employerId = 'Select a verified employer'
    }
    if (!form.title.trim() || form.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters'
    }
    if (!form.location.trim()) {
      nextErrors.location = 'Location is required (e.g. San Francisco, CA or Remote)'
    }
    if (!form.description.trim() || form.description.trim().length < 20) {
      nextErrors.description = 'Description must be at least 20 characters'
    }
    if (form.salaryMin && form.salaryMax && Number(form.salaryMin) > Number(form.salaryMax)) {
      nextErrors.salaryMin = 'Minimum salary cannot exceed maximum salary'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event: FormEvent, publishImmediate: boolean) {
    event.preventDefault()
    if (!canMutate || isPending) return

    if (!validate()) return

    setIsPending(true)
    setServerError(null)
    setActionType(publishImmediate ? 'publish' : 'draft')

    const requirements = form.requirements
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    const responsibilities = form.responsibilities
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    const payload: CreateJobInput = {
      employerId: form.employerId,
      title: form.title.trim(),
      category: form.category,
      seniority: form.seniority,
      employmentType: form.employmentType,
      location: form.location.trim(),
      remote: form.remote,
      salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
      salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
      currency: form.currency || 'USD',
      description: form.description.trim(),
      requirements,
      responsibilities: responsibilities.length > 0 ? responsibilities : undefined,
      tags: tags.length > 0 ? tags : undefined,
      featured: form.featured,
      curationNotes: form.curationNotes.trim() || undefined,
    }

    try {
      let savedJob: AdminJob
      if (isEdit && initialData) {
        savedJob = await updateAdminJob(initialData.id, payload)
        if (publishImmediate && savedJob.status !== 'PUBLISHED') {
          savedJob = await publishAdminJob(savedJob.id)
        }
      } else {
        savedJob = await createAdminJob(payload)
        if (publishImmediate) {
          savedJob = await publishAdminJob(savedJob.id)
        }
      }

      onSuccess?.(savedJob)
      router.push('/admin/jobs')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save job posting'
      setServerError(message)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Card className="p-6 md:p-8">
      {/* Edit vs Live Preview Mode Tabs */}
      <div
        role="tablist"
        aria-label="Job Composer view mode"
        className="mb-6 flex items-center justify-between border-b border-hairline pb-4"
      >
        <div className="flex items-center gap-2">
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'edit'}
            onClick={() => setActiveTab('edit')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
              activeTab === 'edit'
                ? 'bg-ink text-canvas font-semibold shadow-xs'
                : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Edit Mode
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'preview'}
            onClick={() => setActiveTab('preview')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
              activeTab === 'preview'
                ? 'bg-ink text-canvas font-semibold shadow-xs'
                : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Live Seeker Preview
          </button>
        </div>

        <span className="text-xs text-ink-muted hidden sm:inline-block">
          {activeTab === 'edit'
            ? 'Fill out core role attributes and requirements'
            : 'Previewing how seekers interact with this posting'}
        </span>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} noValidate className="space-y-6">
        {serverError && (
          <Alert variant="error" title="Submission failed">
            {serverError}
          </Alert>
        )}

        {activeTab === 'preview' ? (
          <div className="py-2">
            <JobComposerPreview
              formState={form}
              employerName={selectedEmployer?.name || 'Selected Employer'}
            />
          </div>
        ) : (
          <>
            {/* Employer Selection */}
            <div className="space-y-1.5">
          <label htmlFor="job-employer" className="text-sm font-medium text-ink">
            Verified Employer <span className="text-error">*</span>
          </label>
          <select
            id="job-employer"
            value={form.employerId}
            onChange={(e) => updateField('employerId', e.target.value)}
            disabled={!canMutate || isPending}
            className={`w-full rounded-md border bg-surface-1 px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
              errors.employerId ? 'border-error' : 'border-ink-subtle'
            }`}
          >
            <option value="">Select an employer...</option>
            {employers.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name} {emp.verificationStatus === 'VERIFIED' ? '✓ (Verified)' : `(${emp.verificationStatus})`}
              </option>
            ))}
          </select>
          {errors.employerId && (
            <p role="alert" className="text-sm text-error">
              {errors.employerId}
            </p>
          )}
        </div>

        {/* Title */}
        <Input
          label="Job Title"
          id="job-title"
          value={form.title}
          onChange={(e) => updateField('title', e.target.value)}
          placeholder="e.g. Staff Distributed Systems Engineer"
          error={errors.title}
          disabled={!canMutate || isPending}
          required
        />

        {/* Category & Seniority & Employment Type */}
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="job-category" className="text-sm font-medium text-ink">
              Category
            </label>
            <select
              id="job-category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              disabled={!canMutate || isPending}
              className="w-full rounded-md border border-ink-subtle bg-surface-1 px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="job-seniority" className="text-sm font-medium text-ink">
              Seniority Level
            </label>
            <select
              id="job-seniority"
              value={form.seniority}
              onChange={(e) => updateField('seniority', e.target.value)}
              disabled={!canMutate || isPending}
              className="w-full rounded-md border border-ink-subtle bg-surface-1 px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              {SENIORITIES.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="job-type" className="text-sm font-medium text-ink">
              Employment Type
            </label>
            <select
              id="job-type"
              value={form.employmentType}
              onChange={(e) => updateField('employmentType', e.target.value)}
              disabled={!canMutate || isPending}
              className="w-full rounded-md border border-ink-subtle bg-surface-1 px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Location & Remote */}
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Location"
            id="job-location"
            value={form.location}
            onChange={(e) => updateField('location', e.target.value)}
            placeholder="e.g. San Francisco, CA or Remote"
            error={errors.location}
            disabled={!canMutate || isPending}
            required
          />

          <div className="flex items-center pt-7">
            <label className="flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={form.remote}
                onChange={(e) => updateField('remote', e.target.checked)}
                disabled={!canMutate || isPending}
                className="h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong"
              />
              <span>Remote eligible / Telecommute friendly</span>
            </label>
          </div>
        </div>

        {/* Salary Range */}
        <div className="grid gap-5 sm:grid-cols-3">
          <Input
            label="Minimum Salary"
            id="job-salary-min"
            type="number"
            value={form.salaryMin}
            onChange={(e) => updateField('salaryMin', e.target.value)}
            placeholder="e.g. 160000"
            error={errors.salaryMin}
            disabled={!canMutate || isPending}
          />

          <Input
            label="Maximum Salary"
            id="job-salary-max"
            type="number"
            value={form.salaryMax}
            onChange={(e) => updateField('salaryMax', e.target.value)}
            placeholder="e.g. 210000"
            disabled={!canMutate || isPending}
          />

          <Input
            label="Currency"
            id="job-currency"
            value={form.currency}
            onChange={(e) => updateField('currency', e.target.value)}
            placeholder="USD"
            disabled={!canMutate || isPending}
          />
        </div>

        {/* Description & Markdown Helpers */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 pb-1">
            <span className="text-xs font-semibold text-ink-muted">Markdown tools:</span>
            <button
              type="button"
              onClick={() => insertMarkdown('bold')}
              disabled={!canMutate || isPending}
              className="rounded px-2 py-0.5 text-xs font-bold text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-strong disabled:cursor-not-allowed"
            >
              B (Bold)
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('list')}
              disabled={!canMutate || isPending}
              className="rounded px-2 py-0.5 text-xs font-semibold text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-strong disabled:cursor-not-allowed"
            >
              • List
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('code')}
              disabled={!canMutate || isPending}
              className="rounded px-2 py-0.5 font-mono text-xs font-semibold text-ink hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-strong disabled:cursor-not-allowed"
            >
              &lt;/&gt; Code
            </button>
          </div>

          <Textarea
            label="Job Description"
            id="job-description"
            value={form.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Detailed narrative of the team, problem space, and mission..."
            rows={6}
            hint={`${form.description.length} characters (min 20)`}
            error={errors.description}
            disabled={!canMutate || isPending}
            required
          />
        </div>

        {/* Requirements & Responsibilities */}
        <div className="grid gap-5 sm:grid-cols-2">
          <Textarea
            label="Key Requirements (one per line)"
            id="job-requirements"
            value={form.requirements}
            onChange={(e) => updateField('requirements', e.target.value)}
            placeholder="5+ years Go/Rust experience&#10;Distributed systems background&#10;Track record of technical mentorship"
            rows={5}
            disabled={!canMutate || isPending}
          />

          <Textarea
            label="Responsibilities (one per line)"
            id="job-responsibilities"
            value={form.responsibilities}
            onChange={(e) => updateField('responsibilities', e.target.value)}
            placeholder="Lead architecture for streaming pipeline&#10;Participate in on-call rotation&#10;Collaborate with product and data science"
            rows={5}
            disabled={!canMutate || isPending}
          />
        </div>

        {/* Tags */}
        <Input
          label="Tags / Skills (comma-separated)"
          id="job-tags"
          value={form.tags}
          onChange={(e) => updateField('tags', e.target.value)}
          placeholder="TypeScript, Next.js, Postgres, Kubernetes"
          disabled={!canMutate || isPending}
        />

        {/* Featured Toggle */}
        <div className="rounded-lg border border-hairline bg-surface-2/40 p-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => updateField('featured', e.target.checked)}
              disabled={!canMutate || isPending}
              className="mt-0.5 h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong"
            />
            <div>
              <div className="flex items-center gap-1.5 font-medium text-ink">
                <Sparkles className="h-4 w-4 text-accent-strong" aria-hidden="true" />
                <span>Featured Listing</span>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">
                Pin this job to the top of search results and feature it on the home page.
              </p>
            </div>
          </label>
        </div>

        {/* Curation Notes */}
        <Textarea
          label="Internal Curation Notes (Staff only)"
          id="job-curation-notes"
          value={form.curationNotes}
          onChange={(e) => updateField('curationNotes', e.target.value)}
          placeholder="Notes on verified compensation, hiring manager preferences, or source context..."
          rows={3}
          hint={`${form.curationNotes.length} characters`}
          disabled={!canMutate || isPending}
        />
      </>
    )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-hairline pt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push('/admin/jobs')}
            disabled={isPending}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={(e) => handleSubmit(e, false)}
            disabled={!canMutate || isPending}
            aria-busy={isPending && actionType === 'draft'}
          >
            {isPending && actionType === 'draft' ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Saving Draft...
              </>
            ) : (
              'Save as Draft'
            )}
          </Button>

          <Button
            type="button"
            variant="primary"
            onClick={(e) => handleSubmit(e, true)}
            disabled={!canMutate || isPending}
            aria-busy={isPending && actionType === 'publish'}
          >
            {isPending && actionType === 'publish' ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Publishing...
              </>
            ) : (
              <>
                <Check className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Publish Job
              </>
            )}
          </Button>
        </div>
      </form>
    </Card>
  )
}
