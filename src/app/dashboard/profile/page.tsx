'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, FileText, Upload } from 'lucide-react'
import { Alert, Button, Card, Input, SafeImage, Textarea } from '@/components/ui'
import { focusRing } from '@/components/ui/styles'
import { ApiError, getAccessToken } from '@/lib/api/client'
import { updateProfile, uploadAvatar, type ProfileInput } from '@/features/auth/api'
import {
  RESUME_ACCEPT,
  resumeFileError,
  uploadResume,
} from '@/features/applications/api'
import { useAuth } from '@/lib/auth-provider'
import { PushNotificationToggle } from '@/components/dashboard/PushNotificationToggle'
import { PortfolioSection } from '@/components/portfolio/PortfolioSection'
import { ProfileCompletenessCard } from '@/components/dashboard/ProfileCompletenessCard'

export default function ProfilePage() {
  const { user, setSession } = useAuth()

  const [name, setName] = useState(user?.name ?? '')
  const [headline, setHeadline] = useState(user?.headline ?? '')
  const [location, setLocation] = useState(user?.location ?? '')
  const [skillsText, setSkillsText] = useState((user?.skills ?? []).join(', '))
  const [salaryMin, setSalaryMin] = useState(user?.salaryMin ? String(user?.salaryMin) : '')
  const [salaryMax, setSalaryMax] = useState(user?.salaryMax ? String(user?.salaryMax) : '')
  const [currency, setCurrency] = useState(user?.currency ?? 'USD')
  const [remoteOnly, setRemoteOnly] = useState(Boolean(user?.remoteOnly))
  const [employmentType, setEmploymentType] = useState(user?.employmentType ?? 'Full-time')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')

  const [resumeFileName, setResumeFileName] = useState(user?.resumeFileName ?? null)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeError, setResumeError] = useState<string | null>(null)
  const [resumeUploading, setResumeUploading] = useState(false)

  const [avatarError, setAvatarError] = useState<string | null>(null)
  const [avatarUploading, setAvatarUploading] = useState(false)

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [successNotice, setSuccessNotice] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function handleResumeChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const err = resumeFileError(file)
    if (err) {
      setResumeError(err)
      setResumeFile(null)
      return
    }

    setResumeError(null)
    setResumeFile(file)
  }

  async function handleUploadResume() {
    if (!resumeFile) return
    setResumeUploading(true)
    setResumeError(null)

    try {
      const res = await uploadResume(resumeFile)
      setResumeFileName(res.resumeFileName)
      setResumeFile(null)
      setSuccessNotice('Resume uploaded and attached to your profile.')
    } catch (err) {
      setResumeError(
        err instanceof ApiError ? err.message : 'Could not upload resume. Please try again.',
      )
    } finally {
      setResumeUploading(false)
    }
  }

  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select an image file.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Avatar image must be 5 MB or smaller.')
      return
    }

    setAvatarError(null)
    setAvatarUploading(true)

    try {
      const res = await uploadAvatar(file)
      if (user) {
        setSession({ ...user, avatarUrl: res.avatarUrl }, getAccessToken() ?? '')
      }
      setSuccessNotice('Avatar updated successfully.')
    } catch (err) {
      setAvatarError(
        err instanceof ApiError ? err.message : 'Could not upload avatar. Please try again.',
      )
    } finally {
      setAvatarUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setServerError(null)
    setSuccessNotice(null)

    const nextErrors: Record<string, string> = {}
    if (!name.trim()) {
      nextErrors.name = 'Name is required'
    }

    const minNum = salaryMin ? Number(salaryMin) : undefined
    const maxNum = salaryMax ? Number(salaryMax) : undefined

    if (minNum !== undefined && Number.isNaN(minNum)) {
      nextErrors.salaryMin = 'Minimum salary must be a valid number'
    }
    if (maxNum !== undefined && Number.isNaN(maxNum)) {
      nextErrors.salaryMax = 'Maximum salary must be a valid number'
    }
    if (minNum !== undefined && maxNum !== undefined && minNum > maxNum) {
      nextErrors.salaryMax = 'Maximum salary must be greater than or equal to minimum salary'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setSaving(true)

    const skills = skillsText
      .split(',')
      .map((s: string) => s.trim())
      .filter((s: string) => s.length > 0)

    const payload: ProfileInput = {
      name: name.trim(),
      headline: headline.trim() || undefined,
      location: location.trim() || undefined,
      skills: skills.length > 0 ? skills : undefined,
      salaryMin: minNum,
      salaryMax: maxNum,
      currency: currency || undefined,
      remoteOnly,
      employmentType: employmentType || undefined,
      bio: bio.trim() || undefined,
      phone: phone.trim() || undefined,
    }

    try {
      const updated = await updateProfile(payload)
      if (user) {
        setSession(
          {
            ...user,
            ...updated,
            role: user.role,
          },
          getAccessToken() ?? '',
        )
      }
      setSuccessNotice('Your profile has been saved.')
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Could not save profile. Please try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  function handleScrollToSection(sectionId: string) {
    const el = document.getElementById(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.focus?.()
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-ink md:text-2xl">
          Profile & Preferences
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Keep your seeker details up to date to streamline applications and matching.
        </p>
      </div>

      <ProfileCompletenessCard
        user={user}
        onSectionClick={handleScrollToSection}
      />

      {successNotice && (
        <Alert variant="info" title="Saved">
          {successNotice}
        </Alert>
      )}

      {serverError && (
        <Alert variant="error" title="Error">
          {serverError}
        </Alert>
      )}

      {/* Avatar Section */}
      <div id="avatar-section">
        <Card className="p-6">
          <h3 className="text-base font-semibold text-ink">Profile Photo</h3>
          <p className="mt-1 text-xs text-ink-muted">
            Upload an avatar to personalize your account. Images up to 5 MB are supported.
          </p>

          {avatarError && (
            <p role="alert" className="mt-2 text-sm text-error">
              {avatarError}
            </p>
          )}

          <div className="mt-4 flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-accent-strong text-2xl font-bold text-canvas shadow-xs overflow-hidden">
              <SafeImage
                src={user?.avatarUrl}
                alt=""
                width={64}
                height={64}
                className="h-full w-full object-cover"
                fallback={<span>{user?.name?.charAt(0).toUpperCase() ?? 'U'}</span>}
              />
            </div>

            <label className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md border border-ink-subtle bg-surface-1 px-4 py-2 text-sm font-medium text-ink hover:bg-surface-2 focus-within:ring-2 focus-within:ring-accent-strong">
              <span>{avatarUploading ? 'Uploading...' : 'Choose new photo'}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={avatarUploading}
                onChange={handleAvatarChange}
              />
            </label>
          </div>
        </Card>
      </div>

      {/* Resume Section */}
      <div id="resume-section">
        <Card className="p-6">
          <h3 className="text-base font-semibold text-ink">Resume (PDF)</h3>
          <p className="mt-1 text-xs text-ink-muted">
            Attach a master resume to your account. PDF format only, up to 10 MB.
          </p>

          <Link
            href="/dashboard/profile/resume"
            className={`mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent-strong hover:underline ${focusRing}`}
          >
            Build a print-ready resume
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          {resumeFileName && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-hairline bg-surface-2 p-3 text-sm">
              <FileText className="h-5 w-5 text-accent-strong shrink-0" aria-hidden="true" />
              <div className="flex-1 truncate">
                <span className="font-medium text-ink">{resumeFileName}</span>
                <span className="text-xs text-trust ml-2">✓ Attached</span>
              </div>
            </div>
          )}

          {resumeError && (
            <p role="alert" className="mt-2 text-sm text-error">
              {resumeError}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md border border-hairline bg-surface-1 px-4 py-2 text-sm font-medium text-ink hover:bg-surface-2 focus-within:ring-2 focus-within:ring-accent-strong">
              <Upload className="mr-2 h-4 w-4" aria-hidden="true" />
              <span>{resumeFile ? resumeFile.name : 'Select PDF resume'}</span>
              <input
                type="file"
                accept={RESUME_ACCEPT}
                className="sr-only"
                onChange={handleResumeChange}
              />
            </label>

            {resumeFile && (
              <Button
                variant="secondary"
                size="md"
                disabled={resumeUploading}
                onClick={handleUploadResume}
              >
                {resumeUploading ? 'Uploading...' : 'Upload & Save'}
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Profile Form */}
      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <Input
            label="Full name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            error={errors.name}
            onChange={(e) => {
              setName(e.target.value)
              if (errors.name) {
                setErrors((prev) => {
                  const next = { ...prev }
                  delete next.name
                  return next
                })
              }
            }}
            required
          />

          <div id="headline-section">
            <Input
              label="Professional Headline"
              name="headline"
              type="text"
              value={headline}
              error={errors.headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Lead Product Designer & Design Systems Specialist"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div id="location-section">
              <Input
                label="Location"
                name="location"
                type="text"
                value={location}
                error={errors.location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Toronto, ON or Remote"
              />
            </div>

            <Input
              label="Phone number (optional)"
              name="phone"
              type="tel"
              value={phone}
              error={errors.phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555-0199"
            />
          </div>

          <div id="skills-section">
            <Input
              label="Skills (comma separated)"
              name="skills"
              type="text"
              value={skillsText}
              error={errors.skills}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g. TypeScript, React, Next.js, Node.js"
            />
          </div>

          <div id="compensation-section" className="grid gap-5 md:grid-cols-3">
            <Input
              label="Min Salary Expectation"
              name="salaryMin"
              type="number"
              value={salaryMin}
              error={errors.salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              placeholder="e.g. 120000"
            />

            <Input
              label="Max Salary Expectation"
              name="salaryMax"
              type="number"
              value={salaryMax}
              error={errors.salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              placeholder="e.g. 160000"
            />

            <Input
              label="Currency"
              name="currency"
              type="text"
              value={currency}
              error={errors.currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="USD"
            />
          </div>

          <Input
            label="Preferred Employment Type"
            name="employmentType"
            type="text"
            value={employmentType}
            error={errors.employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            placeholder="e.g. Full-time, Contract"
          />

          <div className="flex flex-wrap items-center gap-6 border-t border-hairline pt-4">
            <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                name="remoteOnly"
                checked={remoteOnly}
                onChange={(e) => setRemoteOnly(e.target.checked)}
                className="h-4 w-4 rounded border-hairline text-accent-strong focus:ring-accent-strong"
              />
              <span>I prefer remote roles only</span>
            </label>
          </div>

          <div id="bio-section">
            <Textarea
              label="Bio (optional)"
              name="bio"
              value={bio}
              error={errors.bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share a brief overview of your background, work philosophy, and the kinds of problems you enjoy solving..."
              rows={4}
            />
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" disabled={saving} className="w-full sm:w-auto">
              {saving ? 'Saving changes...' : 'Save profile'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Public Talent Profile & Portfolio */}
      <PortfolioSection />

      {/* Notifications */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-ink">Notifications</h3>
        <PushNotificationToggle />
      </section>
    </div>
  )
}
