'use client'

import { useId, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import { focusRing } from '@/components/ui/styles'
import type { PortfolioProject } from '@/features/community/types'

const MAX_PROJECTS = 12
const MAX_TAGS = 8

interface ProjectGalleryEditorProps {
  initialProjects: PortfolioProject[]
  onSave: (projects: PortfolioProject[]) => Promise<void> | void
  saving?: boolean
}

interface ProjectForm {
  title: string
  description: string
  url: string
  repoUrl: string
  imageUrl: string
  tags: string
  featured: boolean
}

const emptyForm: ProjectForm = {
  title: '',
  description: '',
  url: '',
  repoUrl: '',
  imageUrl: '',
  tags: '',
  featured: false,
}

function isHttpUrl(value: string): boolean {
  if (!value.trim()) return true
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function parseTags(value: string): string[] {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0)
}

function toForm(project: PortfolioProject): ProjectForm {
  return {
    title: project.title ?? '',
    description: project.description ?? '',
    url: project.url ?? '',
    repoUrl: project.repoUrl ?? '',
    imageUrl: project.imageUrl ?? '',
    tags: (project.tags ?? []).join(', '),
    featured: Boolean(project.featured),
  }
}

function toProject(form: ProjectForm, existingId?: string): PortfolioProject {
  const tags = parseTags(form.tags)
  return {
    ...(existingId ? { id: existingId } : {}),
    title: form.title.trim(),
    ...(form.description.trim() ? { description: form.description.trim() } : {}),
    ...(form.url.trim() ? { url: form.url.trim() } : {}),
    ...(form.repoUrl.trim() ? { repoUrl: form.repoUrl.trim() } : {}),
    ...(form.imageUrl.trim() ? { imageUrl: form.imageUrl.trim() } : {}),
    ...(tags.length > 0 ? { tags } : {}),
    featured: form.featured,
  }
}

function validateForm(form: ProjectForm): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!form.title.trim()) {
    errors.title = 'Project title is required.'
  } else if (form.title.trim().length > 80) {
    errors.title = 'Keep the title to 80 characters or fewer.'
  }

  if (!isHttpUrl(form.url)) {
    errors.url = 'Enter a valid URL starting with http:// or https://.'
  }
  if (!isHttpUrl(form.repoUrl)) {
    errors.repoUrl = 'Enter a valid URL starting with http:// or https://.'
  }
  if (!isHttpUrl(form.imageUrl)) {
    errors.imageUrl = 'Enter a valid URL starting with http:// or https://.'
  }

  if (parseTags(form.tags).length > MAX_TAGS) {
    errors.tags = `Add up to ${MAX_TAGS} tags.`
  }

  return errors
}

const iconButton = `inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface-1 text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`

const fieldClass = `mt-1 block min-h-11 w-full rounded-md border border-hairline bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted ${focusRing}`

export function ProjectGalleryEditor({
  initialProjects,
  onSave,
  saving = false,
}: ProjectGalleryEditorProps) {
  const formId = useId()
  const [projects, setProjects] = useState<PortfolioProject[]>(initialProjects)
  const [form, setForm] = useState<ProjectForm>(emptyForm)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saveError, setSaveError] = useState<string | null>(null)
  const [internalSaving, setInternalSaving] = useState(false)

  const busy = saving || internalSaving
  const isEditing = editingIndex !== null
  const atLimit = projects.length >= MAX_PROJECTS

  function updateForm<K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  function resetForm() {
    setForm(emptyForm)
    setErrors({})
  }

  async function persist(next: PortfolioProject[]): Promise<boolean> {
    const previous = projects
    setProjects(next)
    setInternalSaving(true)
    setSaveError(null)
    try {
      await onSave(next)
      return true
    } catch {
      setProjects(previous)
      setSaveError('Could not save projects. Please try again.')
      return false
    } finally {
      setInternalSaving(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!isEditing && atLimit) {
      setSaveError(`You can showcase up to ${MAX_PROJECTS} projects.`)
      return
    }

    const nextErrors = validateForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const existingId = isEditing ? projects[editingIndex]?.id : undefined
    const project = toProject(form, existingId)
    const next = isEditing
      ? projects.map((item, index) => (index === editingIndex ? project : item))
      : [...projects, project]

    const saved = await persist(next)
    if (saved) {
      setEditingIndex(null)
      resetForm()
    }
  }

  async function handleRemove(index: number) {
    const saved = await persist(projects.filter((_, itemIndex) => itemIndex !== index))
    if (!saved) return

    if (editingIndex === index) {
      setEditingIndex(null)
      resetForm()
    } else if (editingIndex !== null && editingIndex > index) {
      setEditingIndex(editingIndex - 1)
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= projects.length) return

    const next = [...projects]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    await persist(next)

    if (editingIndex === index) {
      setEditingIndex(target)
    } else if (editingIndex !== null) {
      if (editingIndex === target) {
        setEditingIndex(index)
      }
    }
  }

  function handleEdit(index: number) {
    setEditingIndex(index)
    setForm(toForm(projects[index]))
    setErrors({})
    setSaveError(null)
  }

  function handleCancelEdit() {
    setEditingIndex(null)
    resetForm()
  }

  return (
    <div className="rounded-xl border border-hairline bg-surface-1 p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-ink">Showcase Projects</h3>
          <p className="mt-1 text-xs text-ink-muted">
            Add up to {MAX_PROJECTS} projects to highlight on your public talent profile.
          </p>
        </div>
        <span className="text-xs font-medium text-ink-muted">
          {projects.length}/{MAX_PROJECTS}
        </span>
      </div>

      {projects.length > 0 ? (
        <ol aria-label="Showcase projects" className="mt-4 space-y-3">
          {projects.map((project, index) => (
            <li
              key={project.id ?? `${project.title}-${index}`}
              className="rounded-lg border border-hairline bg-canvas p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-ink">
                      {project.title}
                    </p>
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 rounded-pill bg-accent-strong/10 px-2 py-0.5 text-[11px] font-semibold text-accent-strong">
                        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                        Featured
                      </span>
                    )}
                  </div>
                  {project.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                      {project.description}
                    </p>
                  )}
                  {project.tags && project.tags.length > 0 && (
                    <p className="mt-1 text-xs text-ink-muted">
                      {project.tags.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void handleMove(index, -1)}
                    disabled={busy || index === 0}
                    aria-label={`Move ${project.title} up`}
                    className={iconButton}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleMove(index, 1)}
                    disabled={busy || index === projects.length - 1}
                    aria-label={`Move ${project.title} down`}
                    className={iconButton}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(index)}
                    disabled={busy}
                    aria-label={`Edit ${project.title}`}
                    className={iconButton}
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRemove(index)}
                    disabled={busy}
                    aria-label={`Remove ${project.title}`}
                    className={iconButton}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed border-hairline bg-canvas p-4 text-sm text-ink-muted">
          No projects yet. Add your first project below.
        </p>
      )}

      <form
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
        className="mt-6 space-y-4 border-t border-hairline pt-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-ink">
            {isEditing ? 'Edit project' : 'Add a project'}
          </h4>
          {isEditing && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className={`inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-xs font-semibold text-ink-muted hover:text-ink ${focusRing}`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Cancel edit
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${formId}-title`} className="text-sm font-medium text-ink">
            Project title <span aria-hidden="true" className="text-error">*</span>
          </label>
          <input
            id={`${formId}-title`}
            type="text"
            value={form.title}
            onChange={(event) => updateForm('title', event.target.value)}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? `${formId}-title-error` : undefined}
            className={fieldClass}
            placeholder="e.g. Distributed Consensus Engine"
          />
          {errors.title && (
            <p
              id={`${formId}-title-error`}
              role="alert"
              aria-live="polite"
              className="text-sm text-error"
            >
              {errors.title}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor={`${formId}-description`} className="text-sm font-medium text-ink">
            Description
          </label>
          <textarea
            id={`${formId}-description`}
            rows={3}
            value={form.description}
            onChange={(event) => updateForm('description', event.target.value)}
            className={`${fieldClass} min-h-24`}
            placeholder="Key architecture decisions and results..."
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor={`${formId}-url`} className="text-sm font-medium text-ink">
              Live project URL
            </label>
            <input
              id={`${formId}-url`}
              type="url"
              value={form.url}
              onChange={(event) => updateForm('url', event.target.value)}
              aria-invalid={errors.url ? true : undefined}
              aria-describedby={errors.url ? `${formId}-url-error` : undefined}
              className={fieldClass}
              placeholder="https://example.com"
            />
            {errors.url && (
              <p
                id={`${formId}-url-error`}
                role="alert"
                aria-live="polite"
                className="text-sm text-error"
              >
                {errors.url}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={`${formId}-repo`} className="text-sm font-medium text-ink">
              Repository URL
            </label>
            <input
              id={`${formId}-repo`}
              type="url"
              value={form.repoUrl}
              onChange={(event) => updateForm('repoUrl', event.target.value)}
              aria-invalid={errors.repoUrl ? true : undefined}
              aria-describedby={errors.repoUrl ? `${formId}-repo-error` : undefined}
              className={fieldClass}
              placeholder="https://github.com/..."
            />
            {errors.repoUrl && (
              <p
                id={`${formId}-repo-error`}
                role="alert"
                aria-live="polite"
                className="text-sm text-error"
              >
                {errors.repoUrl}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor={`${formId}-image`} className="text-sm font-medium text-ink">
              Image URL
            </label>
            <input
              id={`${formId}-image`}
              type="url"
              value={form.imageUrl}
              onChange={(event) => updateForm('imageUrl', event.target.value)}
              aria-invalid={errors.imageUrl ? true : undefined}
              aria-describedby={errors.imageUrl ? `${formId}-image-error` : undefined}
              className={fieldClass}
              placeholder="https://example.com/preview.png"
            />
            {errors.imageUrl && (
              <p
                id={`${formId}-image-error`}
                role="alert"
                aria-live="polite"
                className="text-sm text-error"
              >
                {errors.imageUrl}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={`${formId}-tags`} className="text-sm font-medium text-ink">
              Tags (comma separated)
            </label>
            <input
              id={`${formId}-tags`}
              type="text"
              value={form.tags}
              onChange={(event) => updateForm('tags', event.target.value)}
              aria-invalid={errors.tags ? true : undefined}
              aria-describedby={
                errors.tags ? `${formId}-tags-error` : `${formId}-tags-hint`
              }
              className={fieldClass}
              placeholder="rust, raft, grpc"
            />
            {errors.tags ? (
              <p
                id={`${formId}-tags-error`}
                role="alert"
                aria-live="polite"
                className="text-sm text-error"
              >
                {errors.tags}
              </p>
            ) : (
              <p id={`${formId}-tags-hint`} className="text-xs text-ink-muted">
                Up to {MAX_TAGS} tags.
              </p>
            )}
          </div>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(event) => updateForm('featured', event.target.checked)}
            className="h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong"
          />
          <span>Feature this project at the top of my profile</span>
        </label>

        {saveError && (
          <p role="alert" aria-live="polite" className="text-sm text-error">
            {saveError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy || (!isEditing && atLimit)}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-canvas transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {busy
              ? 'Saving...'
              : isEditing
                ? 'Save project'
                : 'Add project'}
          </button>
          {!isEditing && atLimit && (
            <span className="text-xs text-ink-muted">
              Remove a project to add another.
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
