'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  Building2,
  Calendar,
  ExternalLink,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Users,
} from 'lucide-react'
import { Alert, Badge, Button, ButtonLink, Card, Skeleton } from '@/components/ui'
import { EmployerFormModal } from '@/components/admin/EmployerFormModal'
import { VerificationChecklist } from '@/components/admin/VerificationChecklist'
import { fetchAdminEmployerById } from '@/features/admin/api'
import type { AdminEmployer } from '@/features/admin/types'
import { useAuth } from '@/lib/auth-provider'
import { canMutateContent } from '@/lib/permissions'

export default function AdminEmployerDetailPage() {
  const routeParams = useParams()
  const id = typeof routeParams?.id === 'string' ? routeParams.id : ''
  const { user } = useAuth()
  const canMutate = canMutateContent(user?.role)

  const [isEditModalOpen, setIsEditModalOpen] = useState(false)

  const {
    data: employer,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<AdminEmployer>({
    queryKey: ['admin', 'employer', id],
    queryFn: () => fetchAdminEmployerById(id),
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-80 md:col-span-1" />
          <Skeleton className="h-80 md:col-span-2" />
        </div>
      </div>
    )
  }

  if (isError || !employer) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/employers"
          className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Employers
        </Link>
        <Alert variant="error" title="Employer Not Found">
          <div className="mt-2 flex items-center justify-between">
            <p className="text-sm">
              {error instanceof Error ? error.message : 'Unable to find this employer.'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        </Alert>
      </div>
    )
  }

  const jobs = employer.jobs ?? []

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header Actions Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/employers"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong rounded"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Employer Directory
        </Link>

        <div className="flex items-center gap-2">
          {employer.website && (
            <ButtonLink
              href={employer.website}
              external
              variant="secondary"
              size="sm"
              aria-label={`Preview ${employer.name} website`}
            >
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Preview Website
            </ButtonLink>
          )}
          {canMutate && (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsEditModalOpen(true)}
              >
                <Pencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Edit Employer
              </Button>
              <ButtonLink href={`/admin/jobs/new?employerId=${employer.id}`} size="sm">
                <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Compose Job
              </ButtonLink>
            </>
          )}
        </div>
      </div>

      {/* Main Grid: Overview & Verification Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Company Overview Card */}
        <div className="space-y-6 lg:col-span-1">
          <Card className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-ink">{employer.name}</h1>
                {employer.website && (
                  <a
                    href={employer.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-accent-strong hover:underline"
                  >
                    <span>{employer.website.replace(/^https?:\/\//, '')}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <Badge
                variant={
                  employer.verificationStatus === 'VERIFIED'
                    ? 'trust'
                    : employer.verificationStatus === 'DECLINED'
                      ? 'error'
                      : employer.verificationStatus === 'VETTING'
                        ? 'warning'
                        : 'neutral'
                }
              >
                {employer.verificationStatus}
              </Badge>
            </div>

            <div className="mt-6 space-y-3 border-t border-hairline pt-4 text-xs text-ink-muted">
              {employer.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  <span>{employer.location}</span>
                </div>
              )}
              {employer.size && (
                <div className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  <span>{employer.size} employees</span>
                </div>
              )}
              {employer.industry && (
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  <span>{employer.industry}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                <span>Joined {new Date(employer.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Primary Contact */}
            <div className="mt-6 border-t border-hairline pt-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Primary Contact
              </h2>
              <div className="mt-2 space-y-1.5 text-sm">
                <p className="font-medium text-ink">{employer.contactName}</p>
                <a
                  href={`mailto:${employer.contactEmail}`}
                  className="flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink hover:underline"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  {employer.contactEmail}
                </a>
                {employer.contactPhone && (
                  <a
                    href={`tel:${employer.contactPhone}`}
                    className="flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                    {employer.contactPhone}
                  </a>
                )}
              </div>
            </div>

            {/* About / Bio */}
            {employer.about && (
              <div className="mt-6 border-t border-hairline pt-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  About Company
                </h2>
                <p className="mt-2 whitespace-pre-line text-xs text-ink-muted leading-relaxed">
                  {employer.about}
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Verification Checklist & Jobs Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* 4-Point Verification Checklist */}
          <VerificationChecklist
            employer={employer}
            onVerified={() => refetch()}
            onUpdated={() => refetch()}
          />

          {/* Jobs Under This Employer */}
          <Card className="p-6">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <h2 className="text-base font-semibold text-ink">Curated Job Postings</h2>
                <p className="text-xs text-ink-muted">
                  {jobs.length} role{jobs.length === 1 ? '' : 's'} managed for this employer.
                </p>
              </div>
              {canMutate && (
                <ButtonLink
                  href={`/admin/jobs/new?employerId=${employer.id}`}
                  size="sm"
                  variant="secondary"
                >
                  <Plus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                  New Role
                </ButtonLink>
              )}
            </div>

            {jobs.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-muted">
                No jobs have been composed for this employer yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-hairline">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <Link
                        href={`/admin/jobs/${job.id}/edit`}
                        className="font-medium text-ink hover:text-accent-strong hover:underline"
                      >
                        {job.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span>{job.location}</span>
                        {job.remote && <span>· Remote</span>}
                        {job.seniority && <span>· {job.seniority}</span>}
                        {job.employmentType && <span>· {job.employmentType}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          job.status === 'PUBLISHED'
                            ? 'trust'
                            : job.status === 'CLOSED'
                              ? 'error'
                              : 'neutral'
                        }
                      >
                        {job.status}
                      </Badge>
                      <Link
                        href={`/admin/jobs/${job.id}/edit`}
                        className="text-xs font-semibold text-accent-strong hover:underline"
                      >
                        Edit →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Edit Employer Modal */}
      {isEditModalOpen && (
        <EmployerFormModal
          isOpen={isEditModalOpen}
          employer={employer}
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={() => {
            setIsEditModalOpen(false)
            refetch()
          }}
        />
      )}
    </div>
  )
}
